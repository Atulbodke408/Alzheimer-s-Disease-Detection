import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import { Button } from '../components/ui/button';
import { Brain, ArrowLeft, Download, Share2 } from 'lucide-react';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';

export default function ScanResults() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScanDetails();
  }, [id]);

  const fetchScanDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/scan/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScan(response.data);
    } catch (error) {
      toast.error('Failed to load scan results');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (prediction) => {
    if (prediction?.includes('Non Demented')) return 'text-emerald-600';
    if (prediction?.includes('Very Mild')) return 'text-yellow-600';
    if (prediction?.includes('Mild')) return 'text-orange-600';
    return 'text-red-600';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading results...</div>
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Scan not found</div>
      </div>
    );
  }

  return (
    <div data-testid="scan-results-page" className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button 
              data-testid="back-button"
              variant="ghost" 
              onClick={() => navigate('/dashboard')}
              className="text-slate-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900">MindCareAI</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            Scan Analysis Results
          </h1>
          <p className="text-lg text-slate-600">
            {new Date(scan.created_at).toLocaleString()}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Scan Image */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Brain Scan</h2>
            <div className="bg-slate-900 rounded-xl p-4">
              <img 
                src={`data:image/jpeg;base64,${scan.image_data}`}
                alt="Brain Scan"
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {/* Main Result */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Diagnosis</h2>
              <div className="text-center py-6">
                <div className={`text-4xl font-bold mb-2 ${getStatusColor(scan.prediction)}`}>
                  {scan.prediction}
                </div>
                <div className="text-slate-600 mb-4">Primary Detection</div>
                <div className="text-5xl font-bold text-slate-900">
                  {(scan.confidence * 100).toFixed(1)}%
                </div>
                <div className="text-slate-600">Confidence Level</div>
              </div>
            </div>

            {/* All Probabilities */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Detailed Analysis</h2>
              <div className="space-y-4">
                {Object.entries(scan.all_probabilities || {}).map(([stage, probability], idx) => (
                  <div key={idx}>
                    <div className="flex justify-between mb-2">
                      <span className="font-medium text-slate-900">{stage}</span>
                      <span className="font-semibold text-blue-600">{(probability * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={probability * 100} className="h-2" />
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <Button 
                data-testid="download-report-button"
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl h-12"
                onClick={() => toast.info('Report download feature coming soon')}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Report
              </Button>
              <Button 
                data-testid="share-button"
                variant="outline"
                className="flex-1 border-2 border-blue-200 hover:bg-blue-50 rounded-xl h-12"
                onClick={() => toast.info('Share feature coming soon')}
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-6 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
          <h3 className="font-semibold text-slate-900 mb-2">Important Disclaimer</h3>
          <p className="text-sm text-slate-700">
            This AI-powered analysis is for informational purposes only and should not replace professional medical advice. 
            Always consult with qualified healthcare professionals for diagnosis and treatment decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
