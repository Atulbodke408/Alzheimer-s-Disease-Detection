import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import { Button } from '../components/ui/button';
import { Brain, Upload, MessageSquare, Hospital, Calendar, Activity, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentScans();
  }, []);

  const fetchRecentScans = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/scan/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScans(response.data.slice(0, 5));
    } catch (error) {
      toast.error('Failed to load scans');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div data-testid="dashboard-page" className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900">MindCareAI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-700">Hi, {user?.name}</span>
            <Button 
              data-testid="logout-button"
              variant="ghost" 
              onClick={handleLogout}
              className="text-slate-700 hover:text-red-600"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-lg text-slate-600">
            Here's your health dashboard overview
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            {
              icon: Upload,
              title: 'Upload Scan',
              description: 'Analyze a new brain scan',
              path: '/scan',
              color: 'from-blue-500 to-indigo-500',
              testId: 'upload-scan-card'
            },
            {
              icon: MessageSquare,
              title: 'AI Chatbot',
              description: 'Get medical advice',
              path: '/chatbot',
              color: 'from-indigo-500 to-purple-500',
              testId: 'chatbot-card'
            },
            {
              icon: Hospital,
              title: 'Find Hospitals',
              description: 'Locate specialized care',
              path: '/hospitals',
              color: 'from-purple-500 to-pink-500',
              testId: 'hospitals-card'
            },
            {
              icon: Calendar,
              title: 'Appointments',
              description: 'Manage your bookings',
              path: '/appointments',
              color: 'from-pink-500 to-rose-500',
              testId: 'appointments-card'
            }
          ].map((action, idx) => (
            <div
              key={idx}
              data-testid={action.testId}
              onClick={() => navigate(action.path)}
              className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl border border-blue-100 cursor-pointer group"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{action.title}</h3>
              <p className="text-sm text-slate-600">{action.description}</p>
            </div>
          ))}
        </div>

        {/* Recent Scans */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1">Recent Scans</h2>
              <p className="text-slate-600">Your latest brain scan analyses</p>
            </div>
            <Button 
              data-testid="view-all-scans-button"
              onClick={() => navigate('/scan')}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full"
            >
              View All
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-slate-500">Loading scans...</div>
            </div>
          ) : scans.length === 0 ? (
            <div data-testid="no-scans-message" className="text-center py-12">
              <Activity className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 mb-4">No scans yet</p>
              <Button 
                data-testid="upload-first-scan-button"
                onClick={() => navigate('/scan')}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full"
              >
                Upload Your First Scan
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {scans.map((scan, idx) => (
                <div
                  key={scan.id}
                  data-testid={`scan-item-${idx}`}
                  onClick={() => navigate(`/scan/results/${scan.id}`)}
                  className="p-4 border border-blue-100 rounded-xl hover:bg-blue-50 cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                      <Brain className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900">{scan.prediction || 'Processing...'}</div>
                      <div className="text-sm text-slate-600">
                        {new Date(scan.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-blue-600">
                      {scan.confidence ? `${(scan.confidence * 100).toFixed(1)}% confidence` : scan.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
