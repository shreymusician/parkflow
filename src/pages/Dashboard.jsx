import React, { useContext, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import api from '../services/api';
import { getReservations } from '../services/reservationService';
import { getSessions } from '../services/sessionService';
import { SocketContext } from '../contexts/SocketContext';
import {
  Zap, Map, Car, ArrowRight, Clock, FileText, Activity, User, TrendingUp,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Card, CardHeader, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [profileData, setProfileData] = useState(null);
  const [statsData, setStatsData] = useState(null);
  const [activeRes, setActiveRes] = useState(null);
  const [activeSess, setActiveSess] = useState(null);
  const [history, setHistory] = useState([]);
  const [defaultVehicle, setDefaultVehicle] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [loading, setLoading] = useState(true);

  if (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    if (socket) {
      const handleRefresh = () => setRefreshTrigger(prev => prev + 1);
      socket.on('newNotification', handleRefresh);
      return () => socket.off('newNotification', handleRefresh);
    }
  }, [socket]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [profileRes, resData, sessData, histData, vehData] = await Promise.all([
          api.get('/users/profile'),
          getReservations(),
          getSessions(),
          api.get('/users/history'),
          api.get('/vehicles'),
        ]);

        setProfileData(profileRes.data?.data?.profile);
        setStatsData(profileRes.data?.data?.stats);
        setHistory(histData.data?.data || []);

        const vehicles = vehData.data?.data || [];
        const defaultVid = profileRes.data?.data?.profile?.defaultVehicleId;
        if (defaultVid) {
          setDefaultVehicle(vehicles.find(v => v._id === defaultVid));
        }

        const reservations = resData.data || [];
        setActiveRes(reservations.find(r => ['PENDING', 'CONFIRMED'].includes(r.reservationStatus)));

        const sessions = sessData.data || [];
        setActiveSess(sessions.find(s => s.sessionStatus === 'ACTIVE'));
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [refreshTrigger]);

  const calculateProfileCompletion = (profile) => {
    if (!profile) return 0;
    const fields = ['name', 'email', 'mobileNumber', 'gender', 'dob', 'city', 'defaultVehicleId'];
    let filled = 0;
    fields.forEach(f => { if (profile[f] && profile[f] !== '') filled++; });
    return Math.round((filled / fields.length) * 100);
  };

  const profileCompletion = calculateProfileCompletion(profileData);
  const profileComplete = profileCompletion === 100;
  const firstName = profileData?.name?.split(' ')[0] || user?.name?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-9 w-64 skeleton" />
        <div className="stat-grid">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 skeleton" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <div key={i} className="h-56 skeleton" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={greeting}
        title={`Welcome back, ${firstName}`}
        description="Here's what's happening with your parking today."
        actions={
          <Link to="/profile">
            <Button variant="outline"><User size={15} /> Edit Profile</Button>
          </Link>
        }
      />

      {/* Active Status Alerts */}
      {(activeSess || activeRes) && (
        <div className="flex flex-col gap-3">
          {activeSess && (
            <Card className="border-l-4 border-l-success">
              <CardBody className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-success-soft text-success flex-shrink-0">
                    <Activity size={18} />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">Active Parking Session</h3>
                      <Badge variant="success" dot>Live</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Entry: {new Date(activeSess.entryTime).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
                <Link to="/sessions">
                  <Button variant="success" className="w-full sm:w-auto">Manage <ArrowRight size={14} /></Button>
                </Link>
              </CardBody>
            </Card>
          )}

          {activeRes && !activeSess && (
            <Card className="border-l-4 border-l-warning">
              <CardBody className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning-soft text-warning flex-shrink-0">
                    <Clock size={18} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-foreground">Pending Reservation</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">Status: {activeRes.reservationStatus}</p>
                  </div>
                </div>
                <Link to="/reservations">
                  <Button variant="primary" className="w-full sm:w-auto">View Ticket <ArrowRight size={14} /></Button>
                </Link>
              </CardBody>
            </Card>
          )}
        </div>
      )}

      {/* Stats row */}
      <div className="stat-grid">
        <StatCard icon={FileText} label="Total Reservations" value={statsData?.totalReservations ?? 0} />
        <StatCard icon={Activity} label="Parking Sessions" value={statsData?.totalSessions ?? 0} />
        <StatCard icon={Car} label="Vehicles" value={statsData?.registeredVehicles ?? 0} />
        <StatCard
          icon={TrendingUp}
          label="Profile"
          value={`${profileCompletion}%`}
          status={profileComplete ? 'success' : 'warning'}
        />
      </div>

      {/* Main cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Profile Summary */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Profile Summary</h3>
            <Badge variant={profileComplete ? 'success' : 'warning'}>{profileCompletion}%</Badge>
          </CardHeader>
          <CardBody>
            <div className="occupancy-track mb-5">
              <div
                className="occupancy-fill"
                style={{ width: `${profileCompletion}%`, backgroundColor: profileComplete ? 'var(--success)' : 'var(--warning)' }}
              />
            </div>
            <div className="text-sm">
              {[
                { label: 'Email', value: profileData?.email || user?.email },
                { label: 'Mobile', value: profileData?.mobileNumber || 'Not set' },
                { label: 'City', value: profileData?.city || 'Not set' },
              ].map(item => (
                <div key={item.label} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                  <span className="text-muted-foreground font-medium">{item.label}</span>
                  <span className="font-semibold text-foreground truncate ml-2 max-w-[60%] text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Vehicle Card */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Vehicle Status</h3>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-primary">
              <Car size={16} />
            </span>
          </CardHeader>
          <CardBody>
            <div className="flex items-center justify-between p-3 bg-surface-muted rounded-lg mb-4">
              <span className="text-sm text-muted-foreground">Total Vehicles</span>
              <span className="text-xl font-display font-bold text-foreground">{statsData?.registeredVehicles || 0}</span>
            </div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Default Vehicle</p>
            {defaultVehicle ? (
              <div className="p-3.5 border border-border rounded-lg bg-primary-soft flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground text-sm">{defaultVehicle.vehicleBrand} {defaultVehicle.vehicleModel}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-mono">{defaultVehicle.vehicleNumber}</p>
                </div>
                <Badge variant="primary">Default</Badge>
              </div>
            ) : (
              <div className="p-4 border border-dashed border-border rounded-lg text-center">
                <p className="text-sm text-muted-foreground">No default vehicle set</p>
              </div>
            )}
            <Link to="/vehicles" className="flex items-center justify-center gap-1.5 mt-4 text-sm font-semibold text-primary hover:underline">
              Manage Vehicles <ArrowRight size={13} />
            </Link>
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground">Quick Actions</h3>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-primary">
              <Zap size={16} />
            </span>
          </CardHeader>
          <CardBody className="flex flex-col gap-3">
            <Link to="/request-parking" className="w-full">
              <Button variant="primary" className="w-full"><Zap size={15} /> Request Parking</Button>
            </Link>
            <Link to="/heatmap" className="w-full">
              <Button variant="secondary" className="w-full"><Map size={15} /> View Live Map</Button>
            </Link>
            <Link to="/reservations" className="w-full">
              <Button variant="secondary" className="w-full"><FileText size={15} /> My Reservations</Button>
            </Link>
          </CardBody>
        </Card>
      </div>

      {/* Recent History */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-foreground">Recent Parking History</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Your latest completed sessions</p>
          </div>
          <Link to="/sessions" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View All <ArrowRight size={13} />
          </Link>
        </CardHeader>

        {history.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No history yet"
            description="Your completed sessions will appear here."
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table" style={{ minWidth: '540px' }}>
              <thead>
                <tr>
                  {['Date', 'Hub', 'Vehicle', 'Duration', 'Amount', 'Status'].map(h => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 5).map((session) => (
                  <tr key={session.sessionId}>
                    <td className="whitespace-nowrap font-medium">{new Date(session.entryTime).toLocaleDateString('en-IN')}</td>
                    <td className="max-w-[140px] truncate">{session.locationName}</td>
                    <td className="whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-foreground text-background font-mono text-xs rounded-md">{session.vehicleNumber}</span>
                    </td>
                    <td className="whitespace-nowrap">{session.durationMinutes} min</td>
                    <td className="whitespace-nowrap font-semibold">₹{session.totalAmount}</td>
                    <td>
                      <Badge variant="success">{session.sessionStatus}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
