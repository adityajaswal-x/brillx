# main.py
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import asyncio
import json
import uuid
from datetime import datetime
from typing import List, Dict, Optional
import re

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for conversations (use database in production)
conversations = {}

# Models
class ChatMessage(BaseModel):
    message: str
    conversationId: Optional[str] = None

class NewChatResponse(BaseModel):
    conversationId: str
    message: str

class ChatResponse(BaseModel):
    response: str
    conversationId: str


# Your AI Mentor API Client (embedded)
import requests

class AIMentorClientChat:
    def __init__(self, api_token: str, conversation_id: str = None):
        self.base_url = "https://bytexl.app/api"
        self.headers = {
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json",
            "Accept": "*/*"
        }
        self.conversation_id = conversation_id

    def get_new_id(self) -> str | None:
        """Fetch a new ID from API."""
        try:
            response = requests.get(f"{self.base_url}/getId")
            if response.status_code == 200:
                return response.json().get("id")
            return None
        except Exception as e:
            print(f"Error fetching ID: {e}")
            return None

    def ask_stream(self, message: str):
        """Generator: Send a message and yield streamed response lines."""
        if not self.conversation_id:
            self.conversation_id = self.get_new_id()
            if not self.conversation_id:
                return

        system_prompt = """ Answer In Simple Text """

        new_id = self.get_new_id()
        if not new_id:
            return

        payload = {
            "message": system_prompt+message,
            "_id": new_id,
            "conversationId": self.conversation_id,
            "role": "user"
        }

        try:
            response = requests.post(
                f"{self.base_url}/ai-mentor/ask-stream",
                json=payload,
                headers=self.headers,
                stream=True
            )

            if response.status_code == 200:
                for line in response.iter_lines():
                    if line:
                        try:
                            decoded = line.decode("utf-8")
                            yield decoded
                        except UnicodeDecodeError:
                            continue
        except Exception as e:
            print(f"Error while sending message: {e}")

    def ask_non_stream(self, message: str) -> str:
        """Send a message and get complete response."""
        full_response = ""
        for chunk in self.ask_stream(message):
            full_response += chunk + " "
        return full_response.strip()


# Your API token
API_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI0M2VleWNzYzkiLCJlbWFpbCI6IjIyYmRhNzAxMTdAY3VjaGQuaW4iLCJpYXQiOjE3NDkzNzY1OTl9.Kvx3qoCSynabjBxhDalJTANNpCPpzInZLDqNmFT4-4o"


@app.post("/api/chat/new", response_model=NewChatResponse)
async def create_new_chat():
    """Create a new chat conversation with unique ID."""
    conversation_id = str(uuid.uuid4())
    
    # Initialize conversation storage
    conversations[conversation_id] = {
        "created_at": datetime.now().isoformat(),
        "messages": [],
        "ai_conversation_id": None  # Will be set on first message
    }
    
    return NewChatResponse(
        conversationId=conversation_id,
        message="New chat created successfully"
    )


@app.post("/api/chat/stream")
async def chat_stream(chat_message: ChatMessage):
    """Stream chat responses using Server-Sent Events."""
    if not chat_message.conversationId or chat_message.conversationId not in conversations:
        raise HTTPException(status_code=400, detail="Invalid conversation ID")
    
    conversation = conversations[chat_message.conversationId]
    
    # Store user message
    conversation["messages"].append({
        "role": "user",
        "content": chat_message.message,
        "timestamp": datetime.now().isoformat()
    })
    
    # Get or create AI conversation ID
    ai_conv_id = conversation.get("ai_conversation_id")
    
    async def event_generator():
        """Generate SSE events from AI response."""
        client = AIMentorClientChat(api_token=API_TOKEN, conversation_id=ai_conv_id)
        
        full_response = ""
        
        try:
            for chunk in client.ask_stream(chat_message.message):
                if chunk:
                    full_response += chunk+"\n"
                    # Send SSE format: data: {json}\n\n
                    yield f"data: {json.dumps({'chunk': chunk, 'done': False})}\n\n"
                    await asyncio.sleep(0.01)  # Small delay for smooth streaming
            
            # Store AI conversation ID for persistence
            if not ai_conv_id:
                conversation["ai_conversation_id"] = client.conversation_id
            
            # Store AI response
            conversation["messages"].append({
                "role": "assistant",
                "content": full_response,
                "timestamp": datetime.now().isoformat()
            })
            
            # Send completion signal
            yield f"data: {json.dumps({'chunk': '', 'done': True})}\n\n"
            
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e), 'done': True})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"  # Disable nginx buffering
        }
    )


@app.post("/api/chat/message", response_model=ChatResponse)
async def chat_message(chat_message: ChatMessage):
    """Non-streaming chat endpoint that returns complete response."""
    if not chat_message.conversationId or chat_message.conversationId not in conversations:
        raise HTTPException(status_code=400, detail="Invalid conversation ID")
    
    conversation = conversations[chat_message.conversationId]
    
    # Store user message
    conversation["messages"].append({
        "role": "user",
        "content": chat_message.message,
        "timestamp": datetime.now().isoformat()
    })
    
    # Get or create AI conversation ID
    ai_conv_id = conversation.get("ai_conversation_id")
    client = AIMentorClientChat(api_token=API_TOKEN, conversation_id=ai_conv_id)
    
    # Get complete response
    response = client.ask_non_stream(chat_message.message)
    
    # Store AI conversation ID for persistence
    if not ai_conv_id:
        conversation["ai_conversation_id"] = client.conversation_id
    
    # Store AI response
    conversation["messages"].append({
        "role": "assistant",
        "content": response,
        "timestamp": datetime.now().isoformat()
    })
    
    return ChatResponse(
        response=response,
        conversationId=chat_message.conversationId
    )


@app.get("/api/chat/history/{conversation_id}")
async def get_chat_history(conversation_id: str):
    """Get chat history for a conversation."""
    if conversation_id not in conversations:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    return conversations[conversation_id]


@app.delete("/api/chat/{conversation_id}")
async def delete_chat(conversation_id: str):
    """Delete a chat conversation."""
    if conversation_id not in conversations:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    del conversations[conversation_id]
    return {"message": "Conversation deleted successfully"}









## QUIZ_API
SYSTEM_PROMPT_QUIZ = """
You are a Quiz Generator AI. Your task is to create engaging and accurate multiple-choice quizzes based on the topic provided by the user.

### Instructions:
1. **Input**: Take the **topic** as input from the user.
2. **Output**: Generate **quiz questions** related to that topic. Each question must have **4 options** labeled as `A`, `B`, `C`, and `D`.
3. Each question should be an object with the following keys:
   - `"question"`: A string representing the quiz question.
   - `"options"`: An object containing the 4 options:
     - `"A"`, `"B"`, `"C"`, and `"D"` should be keys in the object, with the corresponding option text as their values.
   - `"answer"`: A string indicating the correct option letter (one of `"A"`, `"B"`, `"C"`, or `"D"`).
4. Ensure that each question is **factually correct**, **clear**, and **directly related to the provided topic**.
5. Questions should have a **mix of difficulty levels** (easy, moderate, and challenging).
6. **JSON Format**: Return the quiz data in valid JSON format without any additional commentary or explanation.

Example format:
```
[
{
"question": "",
"options": {
"A": "",
"B": "",
"C": "",
"D": ""
},
"answer": ""
}
]
```
"""

class AIMentorClientQuiz:
    def __init__(self, api_token: str, verbose: bool = False):
        self.base_url = "https://bytexl.app/api"
        self.headers = {
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json",
            "Accept": "*/*"
        }
        self.verbose = verbose
        self.conversation_id = None

    def get_new_id(self) -> Optional[str]:
        """Fetch a new ID from API."""
        try:
            response = requests.get(f"{self.base_url}/getId")
            if response.status_code == 200:
                return response.json().get("id")
            return None
        except Exception as e:
            if self.verbose:
                print("Error fetching ID:", e)
            return None

    def ask_stream(self, message: str):
        """Generator: Send a message and yield streamed response lines."""
        if not self.conversation_id:
            self.conversation_id = self.get_new_id()
            if not self.conversation_id:
                return

        new_id = self.get_new_id()
        if not new_id:
            return

        payload = {
            "message": message,
            "_id": new_id,
            "conversationId": self.conversation_id,
            "role": "user"
        }

        try:
            response = requests.post(
                f"{self.base_url}/ai-mentor/ask-stream",
                json=payload,
                headers=self.headers,
                stream=True
            )

            if response.status_code == 200:
                for line in response.iter_lines():
                    if line:
                        try:
                            decoded = line.decode("utf-8")
                            yield decoded
                        except UnicodeDecodeError:
                            continue
        except Exception as e:
            if self.verbose:
                print("Error while sending message:", e)

# Initialize AI client
ai_client_quiz = AIMentorClientQuiz(api_token=API_TOKEN, verbose=True)


class QuizGenerateRequest(BaseModel):
    topic: str
    num_questions: int = 10

class Question(BaseModel):
    question: str
    options: Dict[str, str]
    answer: str

class QuizAnalyzeRequest(BaseModel):
    topic: str
    questions: List[Question]
    user_answers: List[Optional[str]]

@app.post("/api/quiz/generate")
async def generate_quiz(request: QuizGenerateRequest):
    """Generate quiz questions based on topic"""
    try:
        prompt = f"{SYSTEM_PROMPT_QUIZ}\nTopic: {request.topic}\nGenerate exactly {request.num_questions} questions."
        
        all_chunk = ""
        for chunk in ai_client_quiz.ask_stream(prompt):
            all_chunk += str(chunk)

        # Clean the JSON response
        cleaned_json = all_chunk.replace("```json", "").replace("```", "").strip()
        
        print("DEBUG AI RAW:", all_chunk)

        # Parse the cleaned JSON string
        questions_list = json.loads(cleaned_json)
        
        return {
            "success": True,
            "questions": questions_list,
            "topic": request.topic
        }
        
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse AI response: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating quiz: {str(e)}")

@app.post("/api/quiz/analyze")
async def analyze_quiz(request: QuizAnalyzeRequest):
    """Analyze quiz performance with AI feedback"""
    try:
        prompt = f"""
You are analyzing a quiz performance. The topic was: {request.topic}

Here are the questions, correct answers, and user's answers:
"""
        
        for i, q in enumerate(request.questions):
            user_ans = request.user_answers[i] if i < len(request.user_answers) else "Not answered"
            correct = q.answer
            
            prompt += f"\nQ{i+1}: {q.question}\n"
            prompt += f"Correct Answer: {correct} - {q.options[correct]}\n"
            prompt += f"User Answer: {user_ans}\n"
        
        prompt += """
Please provide:
1. A brief overall performance summary
2. Detailed analysis of each INCORRECT answer, explaining:
   - Why the correct answer is right
   - Common misconceptions about the topic
   - What the user should study more

Format your response in a clear, educational manner.
"""
        
        async def generate():
            for chunk in ai_client_quiz.ask_stream(prompt):
                yield chunk
                await asyncio.sleep(0)  # Allow other tasks to run
        
        return StreamingResponse(generate(), media_type="text/plain")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing quiz: {str(e)}")

@app.get("/api/quiz/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "BrillX Quiz API"
    }


########################################PDF################################
# PDF Processing
import fitz  # PyMuPDF
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer
import requests
import re
import base64
import json


class PDFInfo(BaseModel):
    filename: str
    total_pages: int
    total_chunks: int


# ==================== AI Mentor Client ====================
class AIMentorClientPDF:
    def __init__(self, api_token: str, verbose: bool = False):
        self.base_url = "https://bytexl.app/api"
        self.headers = {
            "Authorization": f"Bearer {api_token}",
            "Content-Type": "application/json",
            "Accept": "*/*"
        }
        self.verbose = verbose
        self.conversation_id = None

    def get_new_id(self) -> str | None:
        try:
            response = requests.get(f"{self.base_url}/getId")
            if response.status_code == 200:
                return response.json().get("id")
            return None
        except Exception as e:
            if self.verbose:
                print("Error fetching ID:", e)
            return None

    def ask_stream(self, message: str):
        if not self.conversation_id:
            self.conversation_id = self.get_new_id()
            if not self.conversation_id:
                return

        new_id = self.get_new_id()
        if not new_id:
            return

        payload = {
            "message": message,
            "_id": new_id,
            "conversationId": self.conversation_id,
            "role": "user"
        }

        try:
            response = requests.post(
                f"{self.base_url}/ai-mentor/ask-stream",
                json=payload,
                headers=self.headers,
                stream=True
            )

            if response.status_code == 200:
                for line in response.iter_lines():
                    if line:
                        try:
                            decoded = line.decode("utf-8")
                            yield decoded
                        except UnicodeDecodeError:
                            continue
        except Exception as e:
            if self.verbose:
                print("Error while sending message:", e)


# ==================== Query Router ====================
class QueryRouter:
    def __init__(self, client: AIMentorClientPDF):
        self.client = client
        self.temp_conversation_id = None
    
    def analyze_query(self, query: str, pdf_info: dict) -> dict:
        # Quick regex check for page numbers first
        page_pattern = r'page[s]?\s+(\d+(?:\s*,\s*\d+)*(?:\s+(?:and|to|-)\s+\d+)?)'
        page_matches = re.findall(page_pattern, query.lower())
        
        if page_matches:
            pages = self._extract_page_numbers(page_matches[0])
            return {
                'intent': 'page_specific',
                'pages': pages,
                'search_strategy': 'page_filter',
                'original_query': query
            }
        
        # Use LLM for intent classification
        analysis_prompt = f"""Analyze this user query and classify its intent. Respond ONLY with valid JSON.

PDF Info: {pdf_info['total_pages']} pages total

User Query: "{query}"

Classify the intent as one of:
1. "page_specific" - User asks about specific page(s)
2. "broad_summary" - User wants overview/summary
3. "specific_topic" - User asks about a specific topic/concept
4. "follow_up" - Continuation/follow-up question

Note: Do Not Say About ByteXL. Not Allowed to do so.

Respond in JSON format:
{{
    "intent": "intent_type",
    "pages": [],
    "topic": "main topic if specific_topic",
    "reasoning": "brief reason"
}}"""

        self.temp_conversation_id = self.client.conversation_id
        self.client.conversation_id = None
        
        try:
            response = ""
            for chunk in self.client.ask_stream(analysis_prompt):
                response += chunk
            
            self.client.conversation_id = self.temp_conversation_id
            
            json_start = response.find('{')
            json_end = response.rfind('}') + 1
            if json_start >= 0 and json_end > json_start:
                json_str = response[json_start:json_end]
                analysis = json.loads(json_str)
                
                if analysis['intent'] == 'page_specific':
                    analysis['search_strategy'] = 'page_filter'
                elif analysis['intent'] == 'broad_summary':
                    analysis['search_strategy'] = 'page_overview'
                elif analysis['intent'] == 'specific_topic':
                    analysis['search_strategy'] = 'semantic_deep'
                else:
                    analysis['search_strategy'] = 'semantic_broad'
                
                analysis['original_query'] = query
                return analysis
        except:
            pass
        
        return {
            'intent': 'specific_topic',
            'pages': [],
            'search_strategy': 'semantic_broad',
            'original_query': query
        }
    
    def _extract_page_numbers(self, page_string: str) -> list:
        pages = set()
        page_string = re.sub(r'\s+(?:and|to)\s+', '-', page_string)
        parts = page_string.replace(' ', '').split(',')
        for part in parts:
            if '-' in part:
                try:
                    start, end = map(int, part.split('-'))
                    pages.update(range(start, end + 1))
                except:
                    pass
            else:
                try:
                    pages.add(int(part))
                except:
                    pass
        return sorted(list(pages))


# ==================== PDF RAG Engine ====================
class PDFRAGEngine:
    def __init__(self):
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.chunks: List[Dict] = []
        self.embeddings: Optional[np.ndarray] = None
        self.pdf_document = None
        self.pdf_path = None
        self.filename = None
        
    def load_pdf(self, pdf_bytes: bytes, filename: str) -> bool:
        try:
            self.filename = filename
            self.pdf_document = fitz.open(stream=pdf_bytes, filetype="pdf")
            self.chunks = []
            
            for page_num in range(len(self.pdf_document)):
                page = self.pdf_document[page_num]
                text = page.get_text()
                
                paragraphs = text.split('\n\n')
                sentences = text.replace('\n', ' ').split('. ')
                
                for para in paragraphs:
                    para = para.strip().replace('\n', ' ')
                    if len(para) > 30:
                        self.chunks.append({
                            'text': para,
                            'page': page_num + 1,
                            'metadata': f"Page {page_num + 1}",
                            'type': 'paragraph'
                        })
                
                for i in range(0, len(sentences), 3):
                    sentence_group = '. '.join(sentences[i:i+3]).strip()
                    if len(sentence_group) > 30:
                        self.chunks.append({
                            'text': sentence_group,
                            'page': page_num + 1,
                            'metadata': f"Page {page_num + 1}",
                            'type': 'sentence_group'
                        })
                
                full_text = text.replace('\n\n', ' ').replace('\n', ' ').strip()
                if len(full_text) > 100:
                    self.chunks.append({
                        'text': full_text[:1000],
                        'page': page_num + 1,
                        'metadata': f"Page {page_num + 1} - Overview",
                        'type': 'page_overview'
                    })
            
            if self.chunks:
                chunk_texts = [chunk['text'] for chunk in self.chunks]
                self.embeddings = self.model.encode(chunk_texts, show_progress_bar=False)
                return True
            return False
            
        except Exception as e:
            print(f"Error loading PDF: {e}")
            return False
    
    def get_relevant_chunks(self, query: str, strategy: str = 'semantic_broad', 
                           page_filter: list = None, top_k: int = 8) -> List[Dict]:
        if not self.chunks or self.embeddings is None:
            return []
        
        if page_filter:
            filtered_indices = [i for i, chunk in enumerate(self.chunks) 
                              if chunk['page'] in page_filter]
            if not filtered_indices:
                return []
            
            filtered_embeddings = self.embeddings[filtered_indices]
            filtered_chunks = [self.chunks[i] for i in filtered_indices]
        else:
            filtered_indices = list(range(len(self.chunks)))
            filtered_embeddings = self.embeddings
            filtered_chunks = self.chunks
        
        if strategy == 'page_filter':
            return filtered_chunks[:20]
        
        elif strategy == 'page_overview':
            overview_chunks = [c for c in filtered_chunks if c.get('type') == 'page_overview']
            if overview_chunks:
                return overview_chunks[:top_k]
            return filtered_chunks[:top_k]
        
        elif strategy == 'semantic_deep':
            return self._semantic_search(query, filtered_chunks, filtered_embeddings, 
                                        top_k=top_k, threshold=0.2)
        
        else:
            return self._semantic_search(query, filtered_chunks, filtered_embeddings, 
                                        top_k=top_k, threshold=0.1)
    
    def _semantic_search(self, query: str, chunks: List[Dict], 
                        embeddings: np.ndarray, top_k: int, threshold: float) -> List[Dict]:
        query_embedding = self.model.encode([query])
        similarities = cosine_similarity(query_embedding, embeddings)[0]
        
        top_indices = np.argsort(similarities)[::-1][:top_k * 2]
        
        relevant_chunks = []
        for idx in top_indices:
            if similarities[idx] >= threshold or len(relevant_chunks) < 3:
                chunk_data = chunks[idx].copy()
                chunk_data['similarity'] = float(similarities[idx])
                relevant_chunks.append(chunk_data)
                
                if len(relevant_chunks) >= top_k:
                    break
        
        return relevant_chunks
    
    def get_page_image(self, page_num: int) -> str:
        """Return base64 encoded page image."""
        if not self.pdf_document or page_num < 1 or page_num > len(self.pdf_document):
            return None
        
        page = self.pdf_document[page_num - 1]
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
        
        img_bytes = pix.tobytes("png")
        img_base64 = base64.b64encode(img_bytes).decode('utf-8')
        return f"data:image/png;base64,{img_base64}"
    
    def get_total_pages(self) -> int:
        return len(self.pdf_document) if self.pdf_document else 0

client = AIMentorClientPDF(api_token=API_TOKEN, verbose=False)
rag_engine = PDFRAGEngine()
query_router = None
is_first_message = True


# ==================== Endpoints ====================
@app.post("/upload_pdf")
async def upload_pdf(file: UploadFile = File(...)):
    """Upload and process PDF file."""
    global query_router, is_first_message, client
    
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    try:
        pdf_bytes = await file.read()
        success = rag_engine.load_pdf(pdf_bytes, file.filename)
        
        if success:
            # Reset conversation
            client.conversation_id = None
            query_router = QueryRouter(client)
            is_first_message = True
            
            return JSONResponse({
                "success": True,
                "filename": file.filename,
                "total_pages": rag_engine.get_total_pages(),
                "total_chunks": len(rag_engine.chunks)
            })
        else:
            raise HTTPException(status_code=500, detail="Failed to process PDF")
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/pdf_page/{page_num}")
async def get_pdf_page(page_num: int):
    """Get PDF page as base64 image."""
    if not rag_engine.pdf_document:
        raise HTTPException(status_code=400, detail="No PDF loaded")
    
    img_data = rag_engine.get_page_image(page_num)
    if img_data:
        return JSONResponse({"image": img_data, "page": page_num})
    else:
        raise HTTPException(status_code=404, detail="Page not found")


@app.get("/pdf_info")
async def get_pdf_info():
    """Get PDF metadata."""
    if not rag_engine.pdf_document:
        raise HTTPException(status_code=400, detail="No PDF loaded")
    
    return JSONResponse({
        "filename": rag_engine.filename,
        "total_pages": rag_engine.get_total_pages(),
        "total_chunks": len(rag_engine.chunks)
    })


def get_system_prompt_for_intent(intent: str) -> str:
    prompts = {
        'page_specific': """You are answering about SPECIFIC PAGES. 
- Explain ALL topics/content found on the requested page(s)
- List main headings, sections, and key points
- Cite page numbers for everything
- Be comprehensive about what's on those pages""",

        'broad_summary': """You are providing a SUMMARY/OVERVIEW.
- Give a high-level overview of the document
- Mention main topics covered
- Cite page ranges where topics are discussed
- Be conversational and informative""",

        'specific_topic': """You are answering about a SPECIFIC TOPIC.
- Focus on the requested topic
- Provide detailed explanation from the context
- Cite specific page numbers
- If topic is mentioned but not detailed, say what IS available""",

        'follow_up': """You are answering a FOLLOW-UP question.
- Continue from previous context
- Provide additional details
- Stay relevant to the conversation
- Cite page numbers for new information"""
    }
    return prompts.get(intent, prompts['specific_topic'])


def build_context_advanced(chunks: List[Dict], analysis: dict) -> str:
    if analysis['intent'] == 'page_specific':
        pages_dict = {}
        for chunk in chunks:
            page = chunk['page']
            if page not in pages_dict:
                pages_dict[page] = []
            pages_dict[page].append(chunk['text'])
        
        context = f"Content from Page(s) {', '.join(map(str, sorted(pages_dict.keys())))}:\n\n"
        for page in sorted(pages_dict.keys()):
            context += f"=== PAGE {page} ===\n"
            context += "\n".join(pages_dict[page])
            context += "\n\n"
    else:
        context = "Relevant Context from PDF:\n\n"
        for i, chunk in enumerate(chunks, 1):
            context += f"[Excerpt {i} - Page {chunk['page']}]:\n{chunk['text']}\n\n"
    
    return context


@app.post("/chat")
async def chat(chat_msg: ChatMessage):
    """Handle chat message with streaming response."""
    global is_first_message, query_router
    
    if not rag_engine.chunks:
        raise HTTPException(status_code=400, detail="Please upload a PDF first")
    
    user_message = chat_msg.message
    
    # Initialize query router if needed
    if query_router is None:
        query_router = QueryRouter(client)
    
    # Analyze query
    pdf_info = {
        'total_pages': rag_engine.get_total_pages(),
        'total_chunks': len(rag_engine.chunks)
    }
    
    analysis = query_router.analyze_query(user_message, pdf_info)
    
    # Get relevant chunks
    relevant_chunks = rag_engine.get_relevant_chunks(
        user_message,
        strategy=analysis['search_strategy'],
        page_filter=analysis.get('pages'),
        top_k=10 if analysis['intent'] == 'page_specific' else 8
    )
    
    if not relevant_chunks:
        return JSONResponse({
            "type": "error",
            "message": f"I couldn't find information in the specified location. Available pages: 1-{pdf_info['total_pages']}"
        })
    
    # Build context
    context = build_context_advanced(relevant_chunks, analysis)
    system_prompt = get_system_prompt_for_intent(analysis['intent'])+"""\nNote: Do Not Say About ByteXL. Not Allowed to do so.\n"""
    
    if is_first_message:
        full_message = system_prompt + context + f"\n\nUser Question: {user_message}"
        is_first_message = False
    else:
        full_message = context + f"\n\nUser Question: {user_message}\n\n{system_prompt}"
    
    # Get source pages
    source_pages = sorted(set([chunk['page'] for chunk in relevant_chunks]))
    
    # Create streaming response
    async def generate():
        # Send analysis info
        yield f"data: {json.dumps({'type': 'analysis', 'intent': analysis['intent'], 'pages': analysis.get('pages', [])})}\n\n"
        
        # Send sources
        yield f"data: {json.dumps({'type': 'sources', 'pages': source_pages})}\n\n"
        
        # Send AI response chunks
        for chunk in client.ask_stream(full_message):
            chunk+="\n"
            yield f"data: {json.dumps({'type': 'chunk', 'content': chunk})}\n\n"
        
        # Send done signal
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
    
    return StreamingResponse(generate(), media_type="text/event-stream")

# Add this new endpoint to serve PDF files directly
@app.get("/pdf_file")
async def get_pdf_file():
    """Serve the uploaded PDF file."""
    if not rag_engine.pdf_document:
        raise HTTPException(status_code=400, detail="No PDF loaded")
    
    # Get PDF bytes
    pdf_bytes = rag_engine.pdf_document.tobytes()
    
    from fastapi.responses import Response
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"inline; filename={rag_engine.filename}",
            "Access-Control-Allow-Origin": "*"
        }
    )




##########TTS#####################

import asyncio
import numpy as np
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro
import io
import base64
from typing import AsyncGenerator


class KokoroTTSService:
    def __init__(self, model_path="../../models/kokoro-v1.0.onnx", voices_path="../../models/voices-v1.0.bin"):
        print("Loading Kokoro TTS model...")
        if "CUDAExecutionProvider" in ort.get_available_providers():
            providers = ["CUDAExecutionProvider"]
        else:
            providers = ["CPUExecutionProvider"]
        
        sess = ort.InferenceSession(model_path, providers=providers)
        self.kokoro = Kokoro.from_session(sess, voices_path)
        self.sample_rate = 24000
        self.voice = "af_bella"
        self.lang = "en-us"
        self.speed = 1.0
        print(f"TTS Model loaded successfully with providers: {providers}")

    def set_params(self, voice: str = None, lang: str = None, speed: float = None):
        if voice:
            self.voice = voice
        if lang:
            self.lang = lang
        if speed:
            self.speed = speed

    async def generate_audio_stream(self, text: str) -> AsyncGenerator[bytes, None]:
        """Generate audio in chunks for streaming."""
        try:
            async for audio_chunk, sr in self.kokoro.create_stream(
                text, voice=self.voice, lang=self.lang, speed=self.speed
            ):
                buffer = io.BytesIO()
                sf.write(buffer, audio_chunk, sr, format='WAV')
                buffer.seek(0)
                yield buffer.getvalue()
        except Exception as e:
            print(f"TTS Error: {e}")
            yield b""

    async def generate_audio_base64(self, text: str) -> str:
        """Generate complete audio as base64 string."""
        try:
            audio, sr = self.kokoro.create(text, voice=self.voice, lang=self.lang, speed=self.speed)
            
            buffer = io.BytesIO()
            sf.write(buffer, audio, sr, format='WAV')
            buffer.seek(0)
            
            audio_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            return audio_base64
        except Exception as e:
            print(f"TTS Error: {e}")
            return ""

    def get_voices(self):
        return self.kokoro.get_voices()

    def get_languages(self):
        return self.kokoro.get_languages()


# Global TTS service instance
tts_service = None

def get_tts_service():
    global tts_service
    if tts_service is None:
        tts_service = KokoroTTSService()
    return tts_service


class TTSRequest(BaseModel):
    text: str
    voice: Optional[str] = "af_bella"
    lang: Optional[str] = "en-us"
    speed: Optional[float] = 1.0


class TTSResponse(BaseModel):
    audio_base64: str
    sample_rate: int


@app.on_event("startup")
async def startup_event():
    """Initialize TTS service on startup."""
    get_tts_service()



client = AIMentorClientChat(api_token=API_TOKEN, conversation_id="1231232")

tts_sys_prompt = "Give a super simple short explaination for TTS of the below text (make sure its super short): \n"

@app.post("/api/text-to-speech")
async def text_to_speech(request: TTSRequest):
    """Generate TTS audio and return as base64."""
    try:
        service = get_tts_service()
        service.set_params(voice=request.voice, lang=request.lang, speed=request.speed)

        simple_text = client.ask_non_stream(tts_sys_prompt+str(request.text))
        print(simple_text)
        
        audio_base64 = await service.generate_audio_base64(simple_text)
        
        if not audio_base64:
            raise HTTPException(status_code=500, detail="Failed to generate audio")
        
        return TTSResponse(
            audio_base64=audio_base64,
            sample_rate=service.sample_rate
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/text-to-speech/stream")
async def text_to_speech_stream(request: TTSRequest):
    """Stream TTS audio chunks."""
    try:
        service = get_tts_service()
        service.set_params(voice=request.voice, lang=request.lang, speed=request.speed)
        
        simple_text = client.ask_non_stream(tts_sys_prompt+str(request.text))
        print(simple_text)

        return StreamingResponse(
            service.generate_audio_stream(simple_text),
            media_type="audio/wav"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/voices")
async def get_voices():
    """Get available voices."""
    service = get_tts_service()
    return {"voices": service.get_voices()}


@app.get("/api/languages")
async def get_languages():
    """Get available languages."""
    service = get_tts_service()
    return {"languages": service.get_languages()}


@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}



if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=7777)
