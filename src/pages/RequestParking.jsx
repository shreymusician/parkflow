import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Zap, Car, MapPin, Clock, CheckCircle, AlertCircle, ArrowRight, ListOrdered } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Select } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { OccupancyBar, occupancyStatus } from '../components/ui/OccupancyBar';

const RequestParking = () => {
  const [vehicles, setVehicles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [duration, setDuration] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, locRes, profRes] = await Promise.all([
          api.get('/vehicles'), api.get('/locations'), api.get('/users/profile')
        ]);
        setVehicles(vehRes.data.data);
        setLocations(locRes.data.data);

        const defaultVid = profRes.data?.data?.profile?.defaultVehicleId;
        if (defaultVid && vehRes.data.data.some(v => v._id === defaultVid)) {
          setSelectedVehicle(defaultVid);
        } else if (vehRes.data.data.length > 0) {
          setSelectedVehicle(vehRes.data.data[0]._id);
        }
        if (locRes.data.data.length > 0) setSelectedLocation(locRes.data.data[0]._id);
      } catch { setError('Failed to load required data.'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/reservations/request', {
        vehicleId: selectedVehicle,
        locationId: selectedLocation,
        duration: Number(duration)
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to process reservation request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedVehicleData = vehicles.find(v => v._id === selectedVehicle);
  const selectedLocationData = locations.find(l => l._id === selectedLocation);
  const occupancyPercent = selectedLocationData
    ? Math.round(((selectedLocationData.totalCapacity - selectedLocationData.availableSlots) / selectedLocationData.totalCapacity) * 100)
    : 0;
  const occStatus = occupancyStatus(occupancyPercent);
  const occTextClass = occStatus === 'danger' ? 'text-danger' : occStatus === 'warning' ? 'text-warning' : 'text-success';

  if (loading) return (
    <div className="flex flex-col gap-4 max-w-3xl mx-auto">
      <div className="h-9 w-64 skeleton" />
      <div className="h-64 skeleton" />
    </div>
  );

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <PageHeader
        eyebrow="Smart Allocation"
        title="Request Parking"
        description="Our allocation engine will find the best available spot for you instantly."
      />

      {error && (
        <div className="p-4 rounded-lg flex items-center gap-3 text-sm bg-danger-soft text-danger border border-danger/30">
          <AlertCircle size={16} className="flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Result Banner */}
      {result && (
        <Card className={`animate-scale-in border-l-4 ${result.waitlisted ? 'border-l-warning' : 'border-l-success'}`}>
          <CardBody>
            {result.waitlisted ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-soft text-warning">
                    <ListOrdered size={18} />
                  </span>
                  <h3 className="text-lg font-display font-bold text-foreground">Added to Waitlist</h3>
                </div>
                <p className="text-muted-foreground text-sm">The selected location is currently at full capacity.</p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-1">
                  <div className="px-5 py-3 rounded-lg text-center bg-warning-soft border border-warning/30">
                    <p className="text-xs font-bold text-warning uppercase tracking-wider">Queue Position</p>
                    <p className="text-3xl font-display font-bold text-foreground font-mono">{result.position}</p>
                  </div>
                  <p className="text-sm text-muted-foreground flex-1">You'll be notified when a slot becomes available for you.</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-soft text-success">
                    <CheckCircle size={18} />
                  </span>
                  <h3 className="text-lg font-display font-bold text-foreground">Slot Successfully Allocated</h3>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-lg bg-surface-muted border border-border">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">Booking ID</p>
                    <p className="font-mono font-bold text-foreground text-xs md:text-sm break-all">{result.bookingId}</p>
                  </div>
                  <div className="p-4 rounded-lg text-center bg-success-soft border border-success/30">
                    <p className="text-xs font-bold text-success uppercase tracking-wider mb-1">Your Slot</p>
                    <p className="font-display font-bold text-3xl text-foreground">{result.slotNumber}</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground pt-2 border-t border-border flex items-center gap-1.5">
                  <Clock size={13} className="text-warning flex-shrink-0" />
                  You have <strong className="text-foreground">15 minutes</strong> to arrive, or this slot will be auto-released.
                </p>
                <Link to="/reservations" className="self-start">
                  <Button variant="success">View Reservation <ArrowRight size={14} /></Button>
                </Link>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {vehicles.length === 0 ? (
        <Card>
          <EmptyState
            icon={Car}
            title="No Vehicles Registered"
            description="Register a vehicle first to request parking."
            action={
              <Link to="/vehicles">
                <Button variant="primary">Register Vehicle <ArrowRight size={14} /></Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Zap size={16} />
            </span>
            <div>
              <h3 className="font-semibold text-foreground">Smart Allocation Engine</h3>
              <p className="text-xs text-muted-foreground">Fill in your preferences below</p>
            </div>
          </CardHeader>

          <CardBody>
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Vehicle Select */}
              <div className="flex flex-col gap-2">
                <Select
                  label="Select Vehicle"
                  value={selectedVehicle}
                  onChange={e => setSelectedVehicle(e.target.value)}
                  required
                >
                  {vehicles.map(v => (
                    <option key={v._id} value={v._id}>{v.vehicleNumber} — {v.vehicleBrand} {v.vehicleModel} ({v.vehicleType.replace('_', ' ')})</option>
                  ))}
                </Select>
                {selectedVehicleData && (
                  <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-primary bg-primary-soft border border-primary/20">
                    <span className="font-mono font-bold">{selectedVehicleData.vehicleNumber}</span>
                    <span>•</span>
                    <span>{selectedVehicleData.vehicleBrand} {selectedVehicleData.vehicleModel}</span>
                    <span>•</span>
                    <span>{selectedVehicleData.vehicleColor}</span>
                  </div>
                )}
              </div>

              {/* Location Select */}
              <div className="flex flex-col gap-2">
                <Select
                  label="Parking Hub"
                  value={selectedLocation}
                  onChange={e => setSelectedLocation(e.target.value)}
                  required
                >
                  {locations.map(l => (
                    <option key={l._id} value={l._id}>
                      {l.name} — Available: {l.availableSlots}/{l.totalCapacity}
                    </option>
                  ))}
                </Select>

                {selectedLocationData && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground font-medium">Occupancy</span>
                      <span className={`font-bold ${occTextClass}`}>{occupancyPercent}%</span>
                    </div>
                    <OccupancyBar value={occupancyPercent} />
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">{selectedLocationData.availableSlots}</strong> slots available of {selectedLocationData.totalCapacity} total
                    </p>
                  </div>
                )}
              </div>

              {/* Duration */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground flex items-center gap-1.5">
                  <Clock size={14} /> Duration
                </label>
                <div className="flex items-center gap-4">
                  <input type="range" min="1" max="24" value={duration}
                    onChange={e => setDuration(e.target.value)} className="flex-1" />
                  <div className="px-5 py-3 rounded-lg text-center min-w-[84px] bg-primary-soft border border-primary/20">
                    <p className="text-xl font-display font-bold text-primary">{duration}</p>
                    <p className="text-xs text-primary font-medium">{Number(duration) === 1 ? 'hour' : 'hours'}</p>
                  </div>
                </div>
              </div>

              <Button type="submit" size="lg" isLoading={isSubmitting} className="mt-2 w-full">
                {!isSubmitting && <Zap size={18} />}
                {isSubmitting ? 'Allocating…' : 'Request Smart Allocation'}
              </Button>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default RequestParking;
