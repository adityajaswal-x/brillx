"use client";

import React, { useEffect, useState, useRef } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Image from 'next/image';
import Link from 'next/link';
import styles from "./home.module.css";

export default function Home() {
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [activeAccordion, setActiveAccordion] = useState<string | null>("collapseOne");
  const [showBackToTop, setShowBackToTop] = useState(false);
  const carouselRef = useRef<NodeJS.Timeout | null>(null);

  const carouselItems = [
    {
      image: "/images/home1.png",
      subtitle: "AI-Powered Learning Platform",
      title: "Revolutionize Your Learning Experience with BrillX",
      description: "Experience personalized education powered by AI algorithms that adapt to your learning style, pace, and preferences.",
      primaryBtn: "Learn More",
      primaryLink: "/#about",
      secondaryBtn: "Get Started",
      secondaryLink: "/sign-up"
    },
    {
      image: "/images/home2.png",
      subtitle: "Welcome to BrillX",
      title: "Intelligent Knowledge Extraction & Personalized Learning",
      description: "Transform any PDF into interactive learning materials with our advanced AI technology and personalized learning paths.",
      primaryBtn: "Discover Features",
      primaryLink: "/#about",
      secondaryBtn: "Join Now",
      secondaryLink: "/sign-up"
    }
  ];

  const services = [
    {
      icon: "/images/icon1.png",
      title: "Learn Anything",
      description: "Explore any interest or trending topic, take prerequisites, and advance your skills with our comprehensive learning platform."
    },
    {
      icon: "/images/aitutor.png",
      title: "Personalized Education",
      description: "Use AI algorithms to adapt learning materials to user preferences, skills, and pace for optimal learning outcomes."
    },
    {
      icon: "/images/icon3.png",
      title: "Knowledge Extraction",
      description: "Intelligent knowledge extraction from PDFs transforms static documents into interactive learning experiences."
    }
  ];

  const courses = [
    {
      image: "/images/web-dev.jpg",
      category: "Web Development",
      categoryColor: "#2563eb",
      categoryBg: "#dbeafe",
      title: "Full-Stack Web Development",
      description: "Master modern web development with HTML, CSS, JavaScript, React, Node.js, and databases.",
      skills: ["HTML5", "CSS3", "JavaScript", "React", "Node.js"],
      rating: 4.5,
      reviews: 1243,
      duration: "8-10 weeks",
      featured: true
    },
    {
      image: "/images/Data-Analysis.jpg",
      category: "Data Science",
      categoryColor: "#059669",
      categoryBg: "#d1fae5",
      title: "Data Analysis with Python",
      description: "Learn to analyze and visualize data using Python, Pandas, NumPy, and Matplotlib.",
      skills: ["Python", "Pandas", "Data Visualization", "Statistical Analysis"],
      rating: 4.0,
      reviews: 892,
      duration: "6-8 weeks",
      featured: false
    },
    {
      image: "/images/Introduction-To-Machine-Learning-1.jpg",
      category: "AI & Machine Learning",
      categoryColor: "#0284c7",
      categoryBg: "#e0f2fe",
      title: "Introduction to Machine Learning",
      description: "Understand the fundamentals of ML, algorithms, and how to build predictive models.",
      skills: ["Python", "Scikit-learn", "ML Algorithms", "Model Evaluation"],
      rating: 4.6,
      reviews: 1502,
      duration: "10-12 weeks",
      featured: false
    }
  ];

  const faqs = [
    {
      id: "collapseOne",
      question: "What is BrillX?",
      answer: "BrillX is an AI-powered learning platform that revolutionizes education through personalized learning experiences. Our platform uses advanced algorithms to adapt learning materials to each user's preferences, skills, and pace, while also featuring intelligent knowledge extraction from PDFs to transform static documents into interactive learning content."
    },
    {
      id: "collapseTwo",
      question: "How does BrillX personalize learning?",
      answer: "BrillX uses sophisticated AI algorithms to analyze your learning patterns, preferences, and performance. The system adapts content difficulty, learning pace, and material presentation based on your individual needs, ensuring optimal knowledge retention and engagement throughout your learning journey."
    },
    {
      id: "collapseThree",
      question: "What is intelligent knowledge extraction from PDFs?",
      answer: "Our intelligent knowledge extraction technology transforms standard PDF documents into interactive learning materials. The system identifies key concepts, creates structured learning paths, generates quizzes, and extracts relevant examples from your PDFs, making static content dynamic and engaging for effective learning."
    },
    {
      id: "collapseFour",
      question: "What subjects does BrillX cover?",
      answer: "BrillX covers a wide range of subjects with a focus on technology and professional skills. Our current categories include Web Development, App Development, Data Analysis, and Machine Learning, with more subjects being added regularly through our AI-powered content generation and extraction capabilities."
    },
    {
      id: "collapseFive",
      question: "How do I get started with BrillX?",
      answer: "Getting started with BrillX is simple! Just click the Sign Up button to create your account. Our AI will guide you through an initial assessment to understand your learning preferences and goals, then create a personalized learning path tailored specifically to your needs. You can also upload your own PDFs to transform them into interactive learning materials."
    }
  ];

  const aboutFeatures = [
    "AI-Powered Personalization",
    "Intelligent Content Extraction",
    "Adaptive Learning Paths",
    "Real-time Progress Tracking",
    "Smart Knowledge Assessment",
    "Personalized Recommendations"
  ];

  // Carousel autoplay effect
  useEffect(() => {
    carouselRef.current = setInterval(() => {
      setActiveCarouselIndex((prev) => (prev + 1) % carouselItems.length);
    }, 5000);

    return () => {
      if (carouselRef.current) {
        clearInterval(carouselRef.current);
      }
    };
  }, [carouselItems.length]);

  // Back to top button visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextSlide = () => {
    setActiveCarouselIndex((prev) => (prev + 1) % carouselItems.length);
  };

  const prevSlide = () => {
    setActiveCarouselIndex((prev) => (prev - 1 + carouselItems.length) % carouselItems.length);
  };

  const toggleAccordion = (id: string) => {
    setActiveAccordion(activeAccordion === id ? null : id);
  };

  return (
    <>

      {/* Carousel */}
      <div className={styles['carousel-container']}>
        <div className={styles['carousel']}>
          {carouselItems.map((item, index) => (
            <div
              key={index}
              className={`${styles['carousel-item']} ${
                index === activeCarouselIndex ? styles['active'] : ''
              }`}
            >
              <Image
                src={item.image}
                alt={item.subtitle}
                fill
                style={{ objectFit: 'cover' }}
                priority={index === 0}
              />
              <div className={styles['carousel-overlay']}>
                <div className={styles['carousel-content']}>
                  <h5 className={styles['carousel-subtitle']}>{item.subtitle}</h5>
                  <h1 className={styles['carousel-title']}>{item.title}</h1>
                  <p className={styles['carousel-description']}>{item.description}</p>
                  <div className={styles['carousel-buttons']}>
                    <SignedIn>
                        <Link href={"/dashboard"} className={styles['btn-primary']}>
                            Dashboard
                        </Link>
                    </SignedIn>
                    <SignedOut>
                        <Link href={item.primaryLink} className={styles['btn-primary']}>
                            {item.primaryBtn}
                        </Link>
                        <Link href={item.secondaryLink} className={styles['btn-light']}>
                        {   item.secondaryBtn}
                        </Link>
                    </SignedOut>
                    
                  </div>
                </div>
              </div>
            </div>
          ))}

          <button className={styles['carousel-control-prev']} onClick={prevSlide}>
            <i className="fas fa-chevron-left"></i>
          </button>
          <button className={styles['carousel-control-next']} onClick={nextSlide}>
            <i className="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      {/* Services Section */}
      <section className={styles['services-section']}>
        <div className={styles['container']}>
          <div className={styles['section-header']}>
            <h1>Transform Your Learning Journey with BrillX</h1>
            <p>Experience the future of education with AI-powered personalized learning and intelligent content extraction.</p>
          </div>

          <div className={styles['services-grid']}>
            {services.map((service, index) => (
              <div key={index} className={styles['service-card']}>
                <Image 
                  src={service.icon} 
                  alt={service.title} 
                  width={60} 
                  height={60} 
                />
                <h5>{service.title}</h5>
                <p>{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className={styles['about-section']} id='about'>
        <div className={styles['container']}>
          <div className={styles['about-grid']}>
            <div className={styles['about-image']}>
              <Image
                src="/images/asd.png"
                alt="About BrillX"
                fill
                style={{ objectFit: 'cover' }}
              />
            </div>

            <div className={styles['about-content']}>
              <h6 className={styles['about-section-subtitle']}>About Us</h6>
              <h1 className={styles['section-title']}>Welcome to BrillX</h1>
              <p>At BrillX, we're revolutionizing education through artificial intelligence and personalized learning experiences. Our platform adapts to your unique learning style, pace, and preferences to deliver optimal educational outcomes.</p>
              <p>BrillX combines cutting-edge AI technology with educational expertise to create a learning environment that grows with you. Our intelligent algorithms analyze your progress, identify knowledge gaps, and curate content specifically designed to maximize your learning potential.</p>

              <div className={styles['features-grid']}>
                {aboutFeatures.map((feature, index) => (
                  <div key={index} className={styles['feature-item']}>
                    <i className="fa fa-arrow-right"></i>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <Link href="#" className={styles['btn-discover']}>
                Discover More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section className={styles['courses-section']}>
        <div className={styles['container']}>
          <div className={styles['section-header']}>
            <h6 className={styles['section-subtitle']}>Popular Courses</h6>
            <h1>AI-Powered Learning Experiences</h1>
          </div>

          <div className={styles['courses-grid']}>
            {courses.map((course, index) => (
              <div key={index} className={styles['course-card']}>
                {course.featured && (
                  <div className={styles['featured-badge']}>Featured</div>
                )}

                <div className={styles['course-image']}>
                  <Image
                    src={course.image}
                    alt={course.title}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                </div>

                <div className={styles['course-content']}>
                  <span 
                    className={styles['course-category']}
                    style={{ 
                      backgroundColor: course.categoryBg, 
                      color: course.categoryColor 
                    }}
                  >
                    {course.category}
                  </span>

                  <h3>{course.title}</h3>
                  <p>{course.description}</p>

                  <div className={styles['course-skills']}>
                    <div className={styles['skills-label']}>Skills you'll gain:</div>
                    <div className={styles['skills-list']}>
                      {course.skills.map((skill, idx) => (
                        <span 
                          key={idx} 
                          className={styles['skill-tag']}
                          style={{ 
                            backgroundColor: course.categoryBg, 
                            color: course.categoryColor 
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className={styles['course-meta']}>
                    <div className={styles['course-rating']}>
                      <div className={styles['stars']}>
                        {[...Array(5)].map((_, i) => (
                          <i 
                            key={i} 
                            className={
                              i < Math.floor(course.rating) 
                                ? "fas fa-star" 
                                : i < course.rating 
                                ? "fas fa-star-half-alt" 
                                : "far fa-star"
                            }
                          ></i>
                        ))}
                      </div>
                      <span className={styles['rating-value']}>{course.rating}</span>
                      <span className={styles['review-count']}>({course.reviews})</span>
                    </div>
                    <div className={styles['course-duration']}>
                      <i className="far fa-clock"></i> {course.duration}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className={styles['view-all-container']}>
            <Link href="#" className={styles['btn-view-all']}>
              View All Courses
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={styles['faq-section']} id="faq">
        <div className={styles['container']}>
          <div className={styles['section-header']}>
            <h1>Frequently Asked Questions</h1>
          </div>

          <div className={styles['accordion']}>
            {faqs.map((faq, index) => (
              <div key={index} className={styles['accordion-item']}>
                <button
                  className={`${styles['accordion-button']} ${
                    activeAccordion === faq.id ? '' : styles['collapsed']
                  }`}
                  onClick={() => toggleAccordion(faq.id)}
                >
                  {faq.question}
                </button>
                <div
                  className={`${styles['accordion-collapse']} ${
                    activeAccordion === faq.id ? styles['show'] : ''
                  }`}
                >
                  <div className={styles['accordion-body']}>
                    {faq.answer}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles['footer']}>
        <div className={styles['container']}>
          <div className={styles['footer-grid']}>
            <div className={styles['footer-column']}>
              <h4>Quick Link</h4>
              <Link href="/#about">About Us</Link>
              <Link href="/#faq">Faq</Link>
              <Link href="#">Privacy Policy</Link>
              <Link href="#">Terms & Condition</Link>
              <Link href="#">FAQs & Help</Link>
            </div>

            <div className={styles['footer-column']}>
              <h4>Contact</h4>
              <p>
                <i className="fa fa-map-marker-alt"></i> Kharar, Punjab
              </p>
              <p>
                <i className="fa fa-phone-alt"></i> +91 9999999999
              </p>
              <p>
                <i className="fa fa-envelope"></i> brillx@gmail.com
              </p>
              <div className={styles['social-links']}>
                <Link href="#" className={styles['social-btn']}>
                  <i className="fab fa-twitter"></i>
                </Link>
                <Link href="#" className={styles['social-btn']}>
                  <i className="fab fa-facebook-f"></i>
                </Link>
                <Link href="#" className={styles['social-btn']}>
                  <i className="fab fa-youtube"></i>
                </Link>
                <Link href="#" className={styles['social-btn']}>
                  <i className="fab fa-linkedin-in"></i>
                </Link>
              </div>
            </div>

            <div className={styles['footer-column']}>
              <h4>Subscribe to our Newsletter</h4>
              <p>Subscribe now and join our growing community of learners committed to lifelong education!</p>
              <form className={styles['newsletter-form']}>
                <input
                  type="email"
                  placeholder="Your email"
                  required
                  className={styles['newsletter-input']}
                />
                <button type="submit" className={styles['newsletter-btn']}>
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          <div className={styles['copyright']}>
            <p>
              &copy; <Link href="/">BrillX</Link>, All Right Reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Back to Top Button */}
      {showBackToTop && (
        <button className={styles['back-to-top']} onClick={scrollToTop}>
          <i className="fas fa-arrow-up"></i>
        </button>
      )}
    </>
  );
}
