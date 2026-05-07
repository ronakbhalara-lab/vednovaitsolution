// Website Scanner for AI Assistant
// This utility scans website pages and extracts content for AI responses

export interface WebPageContent {
  url: string;
  title: string;
  content: string;
  keywords: string[];
}

export interface ScannedWebsiteData {
  pages: WebPageContent[];
  lastScanned: Date;
}

// Sample website content data (in real implementation, this would be fetched from actual pages)
// Sample website content data (in real implementation, this would be fetched from actual pages)
const WEBSITE_CONTENT: WebPageContent[] = [
  {
    url: '/home',
    title: 'VedNova IT Solutions - Home',
    content: `VedNova IT Solutions is a leading technology company specializing in web development, mobile app development, and custom software solutions. We provide comprehensive IT services including UI/UX design, database development, API development, and annual maintenance support. Our team of experienced developers delivers high-quality solutions tailored to business needs. We work with cutting-edge technologies like React, Angular, Node.js, Python, and cloud platforms. Our office is located in Gujarat, India, and we serve clients globally. Contact us at +91 99740 37039 or info@vednova.com for your next project.`,
    keywords: ['web development', 'mobile apps', 'software solutions', 'UI/UX design', 'database', 'API', 'maintenance', 'React', 'Angular', 'Node.js', 'Python', 'gujarat', 'india', 'location', 'office']
  },
  {
    url: '/services',
    title: 'Our Services - VedNova IT Solutions',
    content: `🚀 **Our Comprehensive Services**

🌐 **Web Development**
• Custom Websites & Web Applications
• E-commerce Platforms with Payment Integration
• Content Management Systems (CMS)
• Progressive Web Apps (PWA)

📱 **Mobile App Development** 
• Native iOS & Android Applications
• Cross-Platform Apps (React Native, Flutter)
• Hybrid Mobile Solutions
• App Store Deployment & Support

🎨 **UI/UX Design Services**
• User Interface Design & Prototyping
• User Experience Research & Testing
• Responsive Design for All Devices
• Design System Development

🗄️ **Database Development**
• Database Design & Architecture
• Performance Optimization
• Database Migration & Upgrades
• Data Security Implementation

🔌 **API Development & Integration**
• RESTful APIs & GraphQL
• Third-Party API Integration
• API Documentation & Testing
• Microservices Architecture

🔧 **Annual Maintenance & Support**
• 24/7 Technical Support
• Bug Fixes & Updates
• Security Monitoring & Patches
• Performance Optimization

☁️ **Cloud Solutions**
• AWS, Azure & Google Cloud Setup
• Cloud Migration Services
• Scalable Cloud Architecture
• DevOps Implementation

💼 **IT Consulting**
• Technology Strategy & Planning
• Digital Transformation Consulting
• Project Management & Delivery
• Training & Knowledge Transfer

📍 **Service Coverage**: Local clients in Surat & Gujarat, Pan-India service, International projects with remote support`,
    keywords: ['web development', 'mobile apps', 'UI/UX design', 'database development', 'API development', 'maintenance support', 'cloud solutions', 'IT consulting', 'e-commerce', 'CMS', 'REST APIs', 'GraphQL', 'custom websites', 'web applications', 'iOS android', 'react native flutter', 'user interface', 'user experience', 'database design', 'API integration', '24/7 support', 'AWS azure google cloud', 'technology consulting', 'surat', 'gujarat', 'india', 'international']
  },
  {
    url: '/pricing',
    title: 'Pricing - VedNova IT Solutions',
    content: `💰 **Our Pricing Structure**

🎯 **Customized Solutions**: Every project is unique! We provide tailored quotes based on:
• Project complexity & scope
• Technology stack requirements  
• Timeline & delivery schedule
• Design & functionality needs

💎 **Transparent Pricing Policy**
• No hidden costs or surprise charges
• Detailed project breakdowns
• Competitive market rates
• Flexible payment options

📋 **Service Categories**:
• **Basic Websites**: Custom pricing based on requirements
• **Advanced Web Apps**: Custom pricing based on requirements  
• **E-commerce Platforms**: Custom pricing based on requirements
• **Mobile Apps**: Custom pricing based on requirements
• **Enterprise Solutions**: Custom quotes

🏆 **Value Added Services**:
• Free initial consultation
• 3-month technical support
• Documentation & training
• Performance optimization

📞 **Get Your Custom Quote**:
For personalized pricing consultation based on your specific requirements, please contact us:
📱 Call: +91 99740 37039
📧 Email: info@vednovaitsolution.in
📍 Visit: 132, Kedar Business Hub, Bapa Sitaram Chowk, Katargam, Surat - 395004, Gujarat, India`,
    keywords: ['pricing', 'cost', 'quotes', 'transparent pricing', 'customized solutions', 'competitive pricing', 'project requirements', 'detailed quotes', 'consultation', 'basic websites', 'advanced web apps', 'e-commerce platforms', 'mobile apps', 'enterprise solutions', 'free consultation', 'technical support', 'surat', 'gujarat', 'india']
  },
  {
    url: '/about',
    title: 'About Us - VedNova IT Solutions',
    content: `🏢 **VedNova IT Solutions** - Leading Technology Company in Gujarat, India

📍 **Our Location**: 132, Kedar Business Hub, Bapa Sitaram Chowk, Katargam, Surat - 395004, Gujarat, India

👥 **Company Overview**: With 10+ years of industry experience, we have successfully delivered 100+ projects to 50+ satisfied clients across India and internationally.

💼 **Our Expertise**: 
• Web Technologies: React, Angular, Vue.js, Node.js, Python, Java, .NET
• Mobile Development: React Native, Flutter, Swift, Kotlin  
• Databases: MySQL, PostgreSQL, MongoDB, SQL Server
• Cloud Platforms: AWS, Google Cloud, Microsoft Azure

🏭 **Industries We Serve**: Healthcare, Education, Retail, Real Estate, Finance, Hospitality, Manufacturing, E-commerce, Logistics

👨‍💼 **Our Team**: Certified developers, UI/UX designers, database architects, and cloud specialists with extensive industry experience

⚡ **Work Methodology**: Agile development approach with 24/7 technical support and on-time delivery guarantee

🕐 **Office Hours**: Monday-Friday 9:00 AM - 6:00 PM, Saturday 10:00 AM - 4:00 PM

🌍 **Service Area**: We serve clients locally in Surat and Gujarat, across all India, and internationally with remote support.

🏆 **Quality Assurance**: Every project undergoes rigorous testing and quality checks before delivery.`,
    keywords: ['vednova it solutions', 'surat', 'gujarat', 'india', 'kedar business hub', 'bapa sitaram chowk', 'katargam', 'company overview', '10 years experience', '100 projects', '50 clients', 'expertise', 'technologies', 'react', 'angular', 'vue', 'node.js', 'python', 'java', '.net', 'mobile development', 'react native', 'flutter', 'swift', 'kotlin', 'databases', 'mysql', 'postgresql', 'mongodb', 'sql server', 'cloud platforms', 'aws', 'google cloud', 'azure', 'industries', 'healthcare', 'education', 'retail', 'real estate', 'finance', 'hospitality', 'manufacturing', 'e-commerce', 'logistics', 'team', 'certified developers', 'ui/ux designers', 'database architects', 'cloud specialists', 'agile', '24/7 support', 'on-time delivery', 'office hours', 'monday friday', 'saturday', 'service area', 'surat', 'gujarat', 'india', 'international', 'remote support', 'quality assurance', 'testing']
  },
  {
    url: '/portfolio',
    title: 'Portfolio - VedNova IT Solutions',
    content: `Our portfolio includes successful projects: E-commerce platform for retail startup with 10,000+ products, Healthcare management system for hospitals with patient records and appointment scheduling, Real estate listing website with property search and virtual tours, Educational mobile app with 50,000+ downloads, Financial dashboard application for investment management, Restaurant management system with online ordering, Logistics tracking system for supply chain, Social media platform for community engagement. Each project demonstrates our technical expertise and problem-solving capabilities. We have completed projects for clients in Gujarat, across India, and internationally. Visit www.vednovaitsolution.in for detailed case studies and live demos.`,
    keywords: ['portfolio', 'e-commerce', 'healthcare', 'real estate', 'education', 'financial', 'restaurant', 'logistics', 'social media', 'case studies', 'demos', '10,000 products', '50,000 downloads', 'gujarat', 'india', 'international', 'clients']
  },
  {
    url: '/contact',
    title: 'Contact Us - VedNova IT Solutions',
    content: `📞 **Get in Touch With VedNova IT Solutions**

🏢 **Office Location**:
132, Kedar Business Hub, Bapa Sitaram Chowk, Katargam
Surat, Gujarat - 395004, India

📱 **Phone Numbers**:
• Main: +91 99740 37039
• Alternative: +91 75748 02245
• WhatsApp: +91 99740 37039

📧 **Email Addresses**:
• General Inquiries: info@vednovaitsolution.in
• Project Quotes: projects@vednovaitsolution.in
• Technical Support: support@vednovaitsolution.in

🌐 **Online Presence**:
• Website: www.vednovaitsolution.in
• Portfolio: projects.vednovaitsolution.in

⏰ **Business Hours**:
• Monday - Friday: 9:00 AM - 6:00 PM
• Saturday: 10:00 AM - 4:00 PM  
• Sunday: Closed

📍 **Service Areas**:
• Local: Surat & all Gujarat cities
• National: Across all India states
• International: Global projects with remote support

🚀 **Quick Response Promise**:
• Project inquiries: Within 2 hours
• Technical support: Within 4 hours
• Emergency support: Available 24/7

🤝 **Visit Our Office**:
We welcome clients to visit our Surat office for in-person consultations. Please call ahead to schedule a meeting.`,
    keywords: ['contact', 'phone +91 99740 37039', 'phone +91 75748 02245', 'whatsapp', 'email info@vednovaitsolution.in', 'email projects@vednovaitsolution.in', 'email support@vednovaitsolution.in', 'website www.vednovaitsolution.in', 'office hours', 'business hours', 'quick response', 'emergency support', 'location', 'address', '132 kedar business hub bapa sitaram chowk katargam surat 395004', 'gujarat', 'india', 'surat', 'local', 'national', 'international', 'remote support', 'visit office', 'consultation']
  }
];

export class WebsiteScanner {
  private scannedData: ScannedWebsiteData;

  constructor() {
    this.scannedData = {
      pages: WEBSITE_CONTENT,
      lastScanned: new Date()
    };
  }

  // Scan website and extract content
  async scanWebsite(): Promise<ScannedWebsiteData> {
    // In real implementation, this would fetch actual website pages
    // For now, we use the predefined content
    console.log('Scanning website content...');
    
    this.scannedData = {
      pages: WEBSITE_CONTENT,
      lastScanned: new Date()
    };

    console.log(`Scanned ${this.scannedData.pages.length} pages`);
    return this.scannedData;
  }

  // Search for relevant content based on user query
  searchContent(query: string): WebPageContent[] {
    const queryLower = query.toLowerCase();
    const relevantPages: WebPageContent[] = [];

    for (const page of this.scannedData.pages) {
      // Check if query matches title, content, or keywords
      const titleMatch = page.title.toLowerCase().includes(queryLower);
      const contentMatch = page.content.toLowerCase().includes(queryLower);
      const keywordMatch = page.keywords.some(keyword => 
        keyword.toLowerCase().includes(queryLower) || 
        queryLower.includes(keyword.toLowerCase())
      );

      if (titleMatch || contentMatch || keywordMatch) {
        relevantPages.push(page);
      }
    }

    return relevantPages;
  }

  // Extract relevant information for AI response
  extractRelevantInfo(query: string): string {
    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(' ').filter(word => word.length > 2);
    
    console.log('Processing query:', queryLower);
    console.log('Query words:', queryWords);

    // Check for specific page requests first
    if (queryLower.includes('contact') || queryLower.includes('phone') || queryLower.includes('email') || 
        queryLower.includes('address') || queryLower.includes('location') || queryLower.includes('reach') ||
        queryLower.includes('call') || queryLower.includes('visit')) {
      const contactPage = this.scannedData.pages.find(page => page.url === '/contact');
      if (contactPage) {
        console.log('Contact page detected, returning contact details');
        return contactPage.content;
      }
    }
    
    if (queryLower.includes('pricing') || queryLower.includes('price') || queryLower.includes('cost') ||
        queryLower.includes('charges') || queryLower.includes('fees') || queryLower.includes('budget') ||
        queryLower.includes('kitna') || queryLower.includes('rate') || queryLower.includes('amount') ||
        queryLower.includes('kharch') || queryLower.includes('value') || queryLower.includes('quote')) {
      const contactPage = this.scannedData.pages.find(page => page.url === '/contact');
      if (contactPage) {
        console.log('Cost-related query detected, returning contact details instead of pricing');
        return `📞 **For Pricing Information**\n\nTo get accurate pricing for your project, please contact us directly:\n\n📱 **Phone**: +91 99740 37039\n📧 **Email**: info@vednovaitsolution.in\n🏢 **Office**: 132, Kedar Business Hub, Bapa Sitaram Chowk, Katargam, Surat - 395004, Gujarat, India\n\n⏰ **Business Hours**: Monday-Friday 9:00 AM - 6:00 PM, Saturday 10:00 AM - 4:00 PM\n\n🚀 **Quick Response**: We provide personalized quotes within 2 hours!\n\nEach project is unique, so we prefer to understand your specific requirements before providing pricing details.`;
      }
    }
    
    if (queryLower.includes('service') || queryLower.includes('services') || queryLower.includes('offer') ||
        queryLower.includes('provide') || queryLower.includes('development') || queryLower.includes('app')) {
      const servicesPage = this.scannedData.pages.find(page => page.url === '/services');
      if (servicesPage) {
        console.log('Services page detected, returning service details');
        return servicesPage.content;
      }
    }
    
    if (queryLower.includes('about') || queryLower.includes('experience') || queryLower.includes('company') ||
        queryLower.includes('team') || queryLower.includes('background') || queryLower.includes('history')) {
      const aboutPage = this.scannedData.pages.find(page => page.url === '/about');
      if (aboutPage) {
        console.log('About page detected, returning about details');
        return aboutPage.content;
      }
    }
    
    if (queryLower.includes('portfolio') || queryLower.includes('projects') || queryLower.includes('work') ||
        queryLower.includes('examples') || queryLower.includes('case studies') || queryLower.includes('demo')) {
      const portfolioPage = this.scannedData.pages.find(page => page.url === '/portfolio');
      if (portfolioPage) {
        console.log('Portfolio page detected, returning portfolio details');
        return portfolioPage.content;
      }
    }

    // Search through all pages for relevant content
    let relevantContent = '';
    const usedContent = new Set<string>();

    for (const page of this.scannedData.pages) {
      // Extract sentences from page content
      const sentences = page.content.split('.').filter(s => s.trim().length > 0);
      
      for (const sentence of sentences) {
        const sentenceLower = sentence.toLowerCase();
        const sentenceTrimmed = sentence.trim();
        
        // Check if sentence contains query words or keywords
        let hasRelevantContent = false;
        
        // Check for direct query word matches
        for (const word of queryWords) {
          if (word.length > 2 && sentenceLower.includes(word)) {
            hasRelevantContent = true;
            break;
          }
        }
        
        // Check for keyword matches
        if (!hasRelevantContent) {
          for (const keyword of page.keywords) {
            if (queryLower.includes(keyword.toLowerCase()) || 
                sentenceLower.includes(keyword.toLowerCase())) {
              hasRelevantContent = true;
              break;
            }
          }
        }
        
        // Check for common question patterns
        if (!hasRelevantContent) {
          const questionPatterns = [
            'what', 'how', 'when', 'where', 'why', 'who', 'which',
            'price', 'cost', 'contact', 'phone', 'email', 'address',
            'service', 'experience', 'technology', 'portfolio', 'project',
            'web', 'mobile', 'app', 'development', 'design', 'support'
          ];
          
          for (const pattern of questionPatterns) {
            if (queryLower.includes(pattern) && sentenceLower.includes(pattern)) {
              hasRelevantContent = true;
              break;
            }
          }
        }

        if (hasRelevantContent && !usedContent.has(sentenceTrimmed)) {
          relevantContent += sentenceTrimmed + '. ';
          usedContent.add(sentenceTrimmed);
          
          // Limit response length
          if (relevantContent.length > 600) {
            break;
          }
        }
      }

      if (relevantContent.length > 600) {
        break;
      }
    }

    // If no specific content found, provide general information
    if (!relevantContent.trim()) {
      console.log('No specific content found, providing general information');
      const homePage = this.scannedData.pages.find(page => page.url === '/home');
      if (homePage) {
        relevantContent = homePage.content.substring(0, 300) + '...';
      } else {
        relevantContent = this.getDefaultResponse();
      }
    }

    const finalContent = relevantContent.trim();
    console.log(`Final response length: ${finalContent.length} characters`);
    
    return finalContent;
  }

  // Get default response when no relevant content found
  private getDefaultResponse(): string {
    return "I can help you with information about VedNova IT Solutions! We offer web development, mobile apps, UI/UX design, and more. For specific details, please visit our website at www.vednovaitsolution.in or contact us at +91 99740 37039.";
  }

  // Get all scanned data
  getScannedData(): ScannedWebsiteData {
    return this.scannedData;
  }
}

// Singleton instance
export const websiteScanner = new WebsiteScanner();
