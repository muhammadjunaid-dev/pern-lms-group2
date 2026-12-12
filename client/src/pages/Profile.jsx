import { CalendarDays, Mail, UserRound } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';

function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your account information.</p>
      </div>

      <Card className="max-w-2xl">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <UserRound className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{user.name}</h2>
            <Badge variant={user.role === 'instructor' ? 'primary' : 'success'} className="mt-1 capitalize">
              {user.role}
            </Badge>
          </div>
        </div>

        <dl className="divide-y divide-slate-100">
          <div className="flex items-center gap-3 py-4">
            <Mail className="h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500">Email</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{user.email}</dd>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-4">
            <CalendarDays className="h-5 w-5 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-500">Member since</dt>
              <dd className="mt-0.5 text-sm text-slate-900">
                {user.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : '-'}
              </dd>
            </div>
          </div>
        </dl>
      </Card>
    </DashboardLayout>
  );
}

export default Profile;
