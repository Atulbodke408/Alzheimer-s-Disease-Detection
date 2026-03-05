import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { API } from '../App';
import { Button } from '../components/ui/button';
import { Brain, Upload, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ScanUpload() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/scan/upload`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Scan analyzed successfully!');
      navigate(`/scan/results/${response.data.id}`);
    } catch (error) {
      toast.error('Failed to upload scan');
      setUploading(false);
    }
  }, [navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.dcm']
    },
    maxFiles: 1,
    disabled: uploading
  });

  return (
    <div data-testid="scan-upload-page" className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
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

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            Upload Brain Scan
          </h1>
          <p className="text-lg text-slate-600">
            Upload an MRI or CT scan for AI-powered Alzheimer's detection
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-blue-100">
          <div
            {...getRootProps()}
            data-testid="dropzone"
            className={`border-3 border-dashed rounded-2xl p-12 text-center cursor-pointer ${
              isDragActive ? 'border-blue-500 bg-blue-50' : 'border-blue-200 hover:border-blue-400'
            } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input {...getInputProps()} data-testid="file-input" />
            
            {uploading ? (
              <div data-testid="uploading-indicator">
                <Loader2 className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
                <p className="text-lg font-semibold text-slate-900 mb-2">Analyzing Scan...</p>
                <p className="text-slate-600">Please wait while we process your brain scan</p>
              </div>
            ) : preview ? (
              <div>
                <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl mb-4" />
                <p className="text-slate-600">Drop another file to replace</p>
              </div>
            ) : (
              <div>
                <Upload className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                <p className="text-lg font-semibold text-slate-900 mb-2">
                  {isDragActive ? 'Drop your scan here' : 'Drag & drop your brain scan'}
                </p>
                <p className="text-slate-600 mb-4">or click to browse files</p>
                <p className="text-sm text-slate-500">Supports: PNG, JPG, JPEG, DICOM</p>
              </div>
            )}
          </div>

          <div className="mt-8 p-6 bg-blue-50 rounded-xl">
            <h3 className="font-semibold text-slate-900 mb-3">Important Information:</h3>
            <ul className="space-y-2 text-sm text-slate-700">
              <li>• Upload MRI or CT scan images in common formats</li>
              <li>• AI analysis typically takes 5-10 seconds</li>
              <li>• Results include probability for each dementia stage</li>
              <li>• Always consult with healthcare professionals for medical decisions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
