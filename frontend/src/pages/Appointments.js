import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Brain, ArrowLeft, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { toast } from 'sonner';

export default function Appointments() {
  const navigate = useNavigate();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    hospital_id: location.state?.hospitalId || '',
    date: '',
    time: '',
    notes: ''
  });

  useEffect(() => {
    fetchData();
    if (location.state?.hospitalId) {
      setShowDialog(true);
    }
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [appointmentsRes, hospitalsRes] = await Promise.all([
        axios.get(`${API}/appointments`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API}/hospitals`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setAppointments(appointmentsRes.data);
      setHospitals(hospitalsRes.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/appointments`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Appointment booked successfully!');
      setShowDialog(false);
      setFormData({ hospital_id: '', date: '', time: '', notes: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to book appointment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700';
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div data-testid="appointments-page" className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50">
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
          <Button
            data-testid="book-new-appointment-button"
            onClick={() => setShowDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full"
          >
            Book New Appointment
          </Button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            Your Appointments
          </h1>
          <p className="text-lg text-slate-600">
            Manage your hospital visits and consultations
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-slate-500">Loading appointments...</div>
          </div>
        ) : appointments.length === 0 ? (
          <div data-testid="no-appointments-message" className="text-center py-20">
            <CalendarIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 mb-4">No appointments scheduled yet</p>
            <Button 
              data-testid="book-first-appointment-button"
              onClick={() => setShowDialog(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-full"
            >
              Book Your First Appointment
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {appointments.map((appointment, idx) => (
              <div
                key={appointment.id}
                data-testid={`appointment-card-${idx}`}
                className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">
                      {appointment.hospital?.name || 'Hospital'}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin className="w-4 h-4" />
                      <span>{appointment.hospital?.address || 'N/A'}</span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                    {appointment.status}
                  </span>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 text-slate-700">
                    <CalendarIcon className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">{appointment.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-700">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <span className="font-medium">{appointment.time}</span>
                  </div>
                  {appointment.notes && (
                    <div className="p-3 bg-blue-50 rounded-lg text-sm text-slate-700">
                      {appointment.notes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Appointment Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent data-testid="appointment-dialog" className="max-w-md">
          <DialogHeader>
            <DialogTitle>Book New Appointment</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="hospital">Select Hospital</Label>
              <select
                data-testid="hospital-select"
                id="hospital"
                value={formData.hospital_id}
                onChange={(e) => setFormData({ ...formData, hospital_id: e.target.value })}
                required
                className="w-full mt-2 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a hospital</option>
                {hospitals.map(hospital => (
                  <option key={hospital.id} value={hospital.id}>
                    {hospital.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                data-testid="date-input"
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
                className="mt-2"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <Label htmlFor="time">Time</Label>
              <Input
                data-testid="time-input"
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                data-testid="notes-input"
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Any specific concerns or requirements..."
                className="mt-2"
                rows={3}
              />
            </div>

            <Button
              data-testid="confirm-booking-button"
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl h-12"
            >
              Confirm Booking
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
