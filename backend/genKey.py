import random
import string

def generate_join_key(prefix: str, length: int = 8) -> str:
    random_part = ''.join(random.choices(string.ascii_uppercase + string.digits, k=length))
    return f"{prefix}-{random_part}"
