
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/authService";

function MemberDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        logoutUser();
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [navigate]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080D18] text-white flex items-center justify-center">
        Loading your dashboard...
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#080D18] text-[#F1F5F9] px-6 py-12">
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome, {user.name}!
            </h1>
            <p className="text-gray-400 mt-2">
              Welcome to your IRONFORGE member dashboard.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="bg-[#2563EB] hover:bg-[#38BDF8] px-6 py-3 rounded-lg font-semibold"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          <div className="bg-[#14243A] border border-[#334155] p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-3">My Membership</h2>
            <p className="text-gray-400">
              Your membership information will appear here.
            </p>
          </div>

          <div className="bg-[#14243A] border border-[#334155] p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-3">Workout Plans</h2>
            <p className="text-gray-400">
              Your workout plans will appear here.
            </p>
          </div>

          <div className="bg-[#14243A] border border-[#334155] p-6 rounded-xl">
            <h2 className="text-xl font-semibold mb-3">Diet Plans</h2>
            <p className="text-gray-400">
              Your diet plans will appear here.
            </p>
          </div>

        </div>

        <div className="mt-8 bg-[#14243A] border border-[#334155] p-6 rounded-xl">
          <h2 className="text-xl font-semibold mb-4">Account Details</h2>
          <p className="text-gray-300">Name: {user.name}</p>
          <p className="text-gray-300 mt-2">Email: {user.email}</p>
          <p className="text-gray-300 mt-2">Role: {user.role}</p>
        </div>

      </div>
    </div>
  );
}

export default MemberDashboard;
