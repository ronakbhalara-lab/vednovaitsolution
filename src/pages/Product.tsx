import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { Layout } from '@/components/layout/Layout';
import { useState, useEffect } from 'react';
import ecommerceBusiness from '@/assets/ecommerce-business.png';
import jewelleryBusiness from '@/assets/jwellery-business.png';
import sass from '@/assets/sass-billing.png';
import attendanceImg from '@/assets/attendance.png';
import shoesImg from '@/assets/shoes.png';
import diamondImg from '@/assets/diamont.png';
import jewelleryImg from '@/assets/jwellery.png';

const productData = [
  {
    id: 4,
    title: "E-Commerce Platform",
    description: "Complete online shopping solution with inventory management and payment integration",
    image: ecommerceBusiness,
    features: ["Product Catalogue", "Payment Gateway", "Order Management"]
  },
  {
    id: 5,
    title: "Jewellery Management",
    description: "Specialized jewellery inventory and catalogue management system with advanced pricing tools and carat tracking.",
    image: jewelleryBusiness,
    features: ["Inventory Tracking", "Pricing Tools", "Catalogue Management"]
  },
  {
    id: 6,
    title: "SaaS Billing",
    description: "Comprehensive subscription management and automated billing system with recurring payments and usage-based pricing",
    image: sass,
    features: ["Subscription Plans", "Automated Invoicing", "Revenue Analytics"]
  }
]

const Product = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 0,
      title: "Attendance Management System",
      description: "Streamline your workforce management with our advanced attendance tracking solution. Monitor employee presence, manage schedules and generate reports effortlessly.",
      image: attendanceImg,
      button: {
        text: "Get Free Trial",
        url: "https://attendance.vednovaitsolution.in/"
      },
      features: [
        { id: "📊", title: "Attendance Report", desc: "Generate comprehensive attendance reports analytics" },
        { id: "💰", title: "Salary Management", desc: "Automated salary calculations based on attendance" },
        { id: "📅", title: "Leave Management", desc: "Streamlined leave application and approvals" },
        { id: "✅", title: "Task Management", desc: "Assign and track tasks with real-time progress" }
      ]
    },
    {
      id: 1,
      title: "Shoes Stock and Billing Software",
      description: "Complete footwear management solution with inventory tracking and billing system. Manage stock, generate reports, and streamline your shoe business operations.",
      image: shoesImg,
      button: {
        text: "Get Free Trial",
        url: "https://shoes.vednovaitsolution.in/"
      },
      features: [
        { id: "📦", title: "Stock Management", desc: "Real-time inventory tracking and management" },
        { id: "💳", title: "Billing System", desc: "Automated billing and payment processing" },
        { id: "📈", title: "Sales Report", desc: "Comprehensive sales analytics and reporting" },
        { id: "⚠️", title: "Out of Stock Report", desc: "Track and manage out-of-stock items efficiently" }
      ]
    },
    {
      id: 2,
      title: "Diamond Management System",
      description: "Specialized diamond inventory and management solution with carat tracking, quality grading, and pricing tools for diamond businesses.",
      image: diamondImg,
      button: {
        text: "Get Free Trial",
        url: "https://demo.vednovaitsolution.in"
      },
      features: [
        { id: "💎", title: "Diamond Tracking", desc: "Track diamonds with carat, clarity, and color details" },
        { id: "🔍", title: "Quality Grading", desc: "Professional grading system for diamond quality assessment" },
        { id: "💰", title: "Dynamic Pricing", desc: "Automated pricing based on market rates and specifications" },
        { id: "📊", title: "Inventory Reports", desc: "Comprehensive reports on diamond stock and valuation" }
      ]
    },
    {
      id: 3,
      title: "Jewellery Management System",
      description: "Complete jewellery inventory and catalogue management system with advanced pricing tools, karat tracking, and order management for jewellery businesses.",
      image: jewelleryImg,
      Target: "parent",
      button: {
        text: "Get Free Trial",
        url: "/contact"
      },
      features: [
        { id: "💍", title: "Jewellery Catalogue", desc: "Digital catalogue with high-quality images and specifications" },
        { id: "👑", title: "Karat Tracking", desc: "Track gold and jewellery items by karat and purity" },
        { id: "💎", title: "Gemstone Management", desc: "Manage gemstones with detailed quality grading" },
        { id: "🏷️", title: "Price Labels", desc: "Generate professional price labels and tags for jewellery items" }
      ]
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <Layout>
      <div className="min-h-screen bg-[#FFFBF0]">
        {/* Hero Slider Section */}
        <section className="relative min-h-[90vh] py-4 lg:py-0 bg-[#FFFBF0] overflow-hidden flex items-center">
          <div className="relative w-full container-custom mx-auto">
            <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-2 lg:gap-12 items-center">

              {/* Left Side - Dynamic Content */}
              <div className="w-full relative h-[480px] sm:h-[550px] lg:h-[600px] flex items-center">
                {slides.map((slide, index) => {
                  return (
                    <motion.div
                      key={slide.id}
                      initial={{ opacity: 0, x: -50 }}
                      animate={{
                        opacity: currentSlide === index ? 1 : 0,
                        x: currentSlide === index ? 0 : -50,
                        transition: { duration: 0.6, ease: "easeInOut" }
                      }}
                      className={`absolute inset-0 w-full flex flex-col justify-center ${currentSlide === index ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'}`}
                    >
                      <div className="max-w-xl w-full">
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#0A2342] mb-2 md:mb-4 leading-tight">
                          {slide.title}
                        </h1>
                        <p className="text-sm md:text-lg text-[#654321]/90 mb-4 md:mb-8">
                          {slide.description}
                        </p>

                        <div className="grid grid-cols-2 gap-2 md:gap-4 mb-4 md:mb-8">
                          {slide.features.map((feature) => (
                            <div key={feature.id} className="bg-white/80 backdrop-blur-sm rounded-xl p-2 md:p-4 border border-[#654321]/20 shadow-lg">
                              <div className="flex flex-col items-center text-center space-y-1 md:space-y-2">
                                <div className="text-2xl md:text-3xl">
                                  {feature.id}
                                </div>
                                <div>
                                  <h3 className="text-xs md:text-sm font-semibold text-[#0A2342]">
                                    {feature.title}
                                  </h3>
                                  <p className="text-[#654321]/70 text-[10px] md:text-xs leading-snug mt-1 hidden sm:block">
                                    {feature.desc}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <Button
                          className="mt-4 md:mt-0 bg-[#654321] text-[#FFFBF0] hover:bg-[#0A2342] transition-all duration-300 px-6 py-3 font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105"
                          asChild
                        >
                          <a href={slide.button.url} target={`_${slide.Target === "parent" ? "parent" : 'blank'}`} rel="noopener noreferrer">
                            {slide.button.text}
                          </a>
                        </Button>
                      </div>
                    </motion.div>
                  )
                })}
              </div>

              {/* Right Side - Image Slider with Arrows */}
              <div className="w-full relative h-[300px] sm:h-[400px] lg:h-[600px] group">
                {slides.map((slide, index) => (
                  <motion.div
                    key={slide.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{
                      opacity: currentSlide === index ? 1 : 0,
                      scale: currentSlide === index ? 1 : 0.9,
                      transition: { duration: 0.6, ease: "easeInOut" }
                    }}
                    className={`absolute inset-0 ${currentSlide === index ? 'z-10' : 'z-0'}`}
                  >
                    <div
                      className="relative w-full h-full rounded-2xl overflow-hidden"
                      style={{
                        backgroundImage: `url(${slide.image})`,
                        backgroundSize: 'contain',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                      }}
                    />
                  </motion.div>
                ))}

                {/* Navigation Arrows (On Image) */}
                <button
                  onClick={prevSlide}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md text-[#0A2342] p-2 sm:p-3 rounded-full hover:bg-white transition-all duration-300 shadow-lg lg:opacity-0 lg:group-hover:opacity-100"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>

                <button
                  onClick={nextSlide}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/90 backdrop-blur-md text-[#0A2342] p-2 sm:p-3 rounded-full hover:bg-white transition-all duration-300 shadow-lg lg:opacity-0 lg:group-hover:opacity-100"
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Dots Indicator */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={`h-2.5 sm:h-3 rounded-full transition-all duration-300 ${currentSlide === index
                        ? 'bg-[#0A2342] w-6 sm:w-8'
                        : 'bg-[#0A2342]/30 hover:bg-[#0A2342]/50 w-2.5 sm:w-3'
                        }`}
                    />
                  ))}
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="pt-0 pb-10">
          <div className="container-custom">
            <AnimatedSection>
              <SectionHeader
                title="Featured Products"
                description="Explore our range of cutting-edge solutions"
                align="center"
              />
            </AnimatedSection>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
              {productData.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="h-48 rounded-lg mb-4 flex items-center justify-center">
                    <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-6 pt-2">
                    <h3 className="text-xl font-semibold text-[#0A2342] mb-2">
                      {product.title}
                    </h3>
                    <p className="text-[#654321]/70 mb-4">
                      {product.description}
                    </p>
                    <div className="space-y-2">
                      {product.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center text-sm text-[#654321]/60">
                          <span className="w-1.5 h-1.5 bg-[#654321] rounded-full mr-2"></span>
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Product;
