import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Brain, Activity, MessageSquare, Hospital, Shield, Zap } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div data-testid="landing-page" className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900">MindCareAI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              data-testid="login-button"
              variant="ghost" 
              onClick={() => navigate('/auth')}
              className="text-slate-700 hover:text-blue-600 hover:bg-blue-50"
            >
              Login
            </Button>
            <Button 
              data-testid="get-started-button"
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full px-6"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            AI-Powered Early Detection
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 mb-6 leading-tight">
            Detect Alzheimer's <br />
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Earlier with AI
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Advanced machine learning technology for accurate Alzheimer's disease detection from brain scans.
            Get instant results, expert guidance, and connect with specialized care.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button 
              data-testid="start-scan-button"
              size="lg"
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full px-8 text-lg h-14"
            >
              Start Free Scan
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="rounded-full px-8 text-lg h-14 border-2 border-blue-200 hover:bg-blue-50"
            >
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            Comprehensive Care Platform
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Everything you need for Alzheimer's detection and care management in one place
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Brain,
              title: 'AI Scan Analysis',
              description: 'Upload brain scans for instant AI-powered analysis with detailed probability breakdowns',
              color: 'from-blue-500 to-indigo-500'
            },
            {
              icon: MessageSquare,
              title: 'Medical Chatbot',
              description: 'Get 24/7 support and answers to your questions from our AI medical assistant',
              color: 'from-indigo-500 to-purple-500'
            },
            {
              icon: Hospital,
              title: 'Hospital Network',
              description: 'Connect with specialized Alzheimer care centers and memory clinics',
              color: 'from-purple-500 to-pink-500'
            },
            {
              icon: Activity,
              title: 'Scan History',
              description: 'Track your scans over time and monitor progression with detailed reports',
              color: 'from-pink-500 to-rose-500'
            },
            {
              icon: Shield,
              title: 'Secure & Private',
              description: 'Your medical data is encrypted and protected with industry-standard security',
              color: 'from-emerald-500 to-teal-500'
            },
            {
              icon: Brain,
              title: 'Expert Reports',
              description: 'Generate comprehensive reports to share with your healthcare providers',
              color: 'from-teal-500 to-cyan-500'
            }
          ].map((feature, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl border border-blue-100"
            >
              <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            Join thousands of users who trust MindCareAI for early Alzheimer's detection
          </p>
          <Button 
            data-testid="cta-get-started-button"
            size="lg"
            onClick={() => navigate('/auth')}
            className="bg-white text-blue-600 hover:bg-blue-50 rounded-full px-8 text-lg h-14"
          >
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-100 bg-white py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-slate-600">
          <p>© 2025 MindCareAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
