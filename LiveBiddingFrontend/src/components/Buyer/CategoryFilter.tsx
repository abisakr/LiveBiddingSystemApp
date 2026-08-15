import { Heart, Users, Calendar, MessageSquare, BarChart3, Shield, FileText, Zap } from "lucide-react";

export default function FeaturesShowcase() {
  const features = [
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Patient Management",
      description: "Comprehensive patient records, medical history, and treatment plans",
      color: "bg-red-50",
      iconColor: "text-red-600",
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Smart Scheduling",
      description: "Intelligent appointment booking with automated reminders",
      color: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Patient Communication",
      description: "Direct messaging with patients for consultations and follow-ups",
      color: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Analytics Dashboard",
      description: "Detailed insights into your practice performance and patient data",
      color: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Secure & Compliant",
      description: "HIPAA compliant with end-to-end encryption for patient privacy",
      color: "bg-yellow-50",
      iconColor: "text-yellow-600",
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Digital Prescriptions",
      description: "E-prescription management integrated with local pharmacies",
      color: "bg-indigo-50",
      iconColor: "text-indigo-600",
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Team Collaboration",
      description: "Work seamlessly with nurses and staff in your practice",
      color: "bg-pink-50",
      iconColor: "text-pink-600",
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Quick Actions",
      description: "Lightning-fast access to critical patient information",
      color: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-8 text-white">
        <h2 className="text-3xl font-bold mb-3">Powerful Features for Modern Doctors</h2>
        <p className="text-lg text-blue-100">
          MeroDoctor provides an all-in-one platform to manage your practice efficiently
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, index) => (
          <div
            key={index}
            className={`${feature.color} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all hover:-translate-y-1`}
          >
            <div className={`${feature.iconColor} mb-4`}>
              {feature.icon}
            </div>
            <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-600">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Key Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-3xl font-bold text-blue-600 mb-2">10,000+</h3>
          <p className="text-gray-600">Active Doctors</p>
          <p className="text-sm text-gray-500 mt-2">
            Join thousands of healthcare professionals
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-3xl font-bold text-green-600 mb-2">99.9%</h3>
          <p className="text-gray-600">Uptime Guarantee</p>
          <p className="text-sm text-gray-500 mt-2">
            Reliable service you can depend on
          </p>
        </div>
        <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-3xl font-bold text-purple-600 mb-2">24/7</h3>
          <p className="text-gray-600">Customer Support</p>
          <p className="text-sm text-gray-500 mt-2">
            Always here to help you succeed
          </p>
        </div>
      </div>

      {/* Proposal Section */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-8 border border-blue-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Why Choose MeroDoctor?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            "📱 Mobile-friendly interface for on-the-go access",
            "🔒 HIPAA compliant with enterprise-grade security",
            "⚡ Fast performance optimized for reliability",
            "🌍 Available in multiple languages",
            "💰 Transparent pricing with no hidden fees",
            "🎯 Customizable workflows for your practice",
            "📊 Real-time analytics and reporting",
            "🤝 Dedicated onboarding and training",
          ].map((item, index) => (
            <div key={index} className="flex items-start gap-3 text-gray-700">
              <span className="text-xl mt-1">{item.charAt(0)}</span>
              <p>{item.slice(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-white rounded-2xl p-8 border-2 border-blue-600 text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-3">
          Ready to transform your practice?
        </h3>
        <p className="text-gray-600 mb-6">
          Start managing your patients more effectively with MeroDoctor
        </p>
        <button className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold inline-block">
          Contact Sales
        </button>
      </div>
    </div>
  );
}
