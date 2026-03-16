import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import { useAdmin } from '../context/AdminContext';

export default function Dashboard() {
  const { admin } = useAdmin();

  const [stats, setStats] = useState({
    totalFarmers: 0,
    totalBuyers: 0,
    totalCrops: 0,
    availableCrops: 0,
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    totalReviews: 0,
  });

  const [activeTab, setActiveTab] = useState('stats');
  const [farmers, setFarmers] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search terms
  const [searchFarmers, setSearchFarmers] = useState('');
  const [searchBuyers, setSearchBuyers] = useState('');
  const [searchCrops, setSearchCrops] = useState('');
  const [searchOrders, setSearchOrders] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [statsRes, farmersRes, buyersRes, cropsRes, ordersRes] = await Promise.all([
        api.get('/admin/reports'),
        api.get('/admin/farmers'),
        api.get('/admin/buyers'),
        api.get('/admin/crops'),
        api.get('/admin/orders'), // ← new endpoint for all orders
      ]);

      setStats(statsRes.data.stats || {});
      setFarmers(farmersRes.data.farmers || []);
      setBuyers(buyersRes.data.buyers || []);
      setCrops(cropsRes.data.crops || []);
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      console.error('Admin dashboard data failed:', err);
      setError('Failed to load dashboard data. Please check backend and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Filtered lists
  const filteredFarmers = farmers.filter(f =>
    (f.name || '').toLowerCase().includes(searchFarmers.toLowerCase()) ||
    (f.username || '').toLowerCase().includes(searchFarmers.toLowerCase())
  );

  const filteredBuyers = buyers.filter(b =>
    (b.name || '').toLowerCase().includes(searchBuyers.toLowerCase()) ||
    (b.username || '').toLowerCase().includes(searchBuyers.toLowerCase())
  );

  const filteredCrops = crops.filter(c =>
    (c.name || '').toLowerCase().includes(searchCrops.toLowerCase()) ||
    (c.variety || '').toLowerCase().includes(searchCrops.toLowerCase())
  );

  const filteredOrders = orders.filter(o =>
    (o.crop?.name || '').toLowerCase().includes(searchOrders.toLowerCase()) ||
    (o.buyer?.name || '').toLowerCase().includes(searchOrders.toLowerCase()) ||
    (o.farmer?.name || '').toLowerCase().includes(searchOrders.toLowerCase())
  );

  const StatCard = ({ title, value, color }) => (
    <div className={`bg-white p-6 rounded-xl shadow-md border-l-4 ${color} hover:shadow-lg transition-all`}>
      <h3 className="text-lg font-semibold text-gray-600 mb-1">{title}</h3>
      <p className="text-4xl font-bold text-gray-800">{value}</p>
    </div>
  );

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      delivered: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1) || 'Unknown'}
      </span>
    );
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="flex justify-center items-center min-h-[70vh]">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r">
              {error}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap border-b border-gray-200 mb-8 gap-2 overflow-x-auto">
          {['stats', 'farmers', 'buyers', 'crops', 'orders'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 font-medium rounded-t-lg transition-all whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <StatCard title="Total Farmers" value={stats.totalFarmers} color="border-green-500" />
            <StatCard title="Total Buyers" value={stats.totalBuyers} color="border-blue-600" />
            <StatCard title="Total Crops" value={stats.totalCrops} color="border-purple-600" />
            <StatCard title="Available Crops" value={stats.availableCrops} color="border-emerald-600" />
            <StatCard title="Total Orders" value={stats.totalOrders} color="border-orange-600" />
            <StatCard title="Pending Orders" value={stats.pendingOrders} color="border-yellow-600" />
            <StatCard title="Delivered Orders" value={stats.deliveredOrders} color="border-teal-600" />
            <StatCard title="Total Reviews" value={stats.totalReviews} color="border-pink-600" />
          </div>
        )}

        {/* Farmers Tab */}
        {activeTab === 'farmers' && (
          <div>
            <input
              type="text"
              placeholder="Search farmers by name or username..."
              value={searchFarmers}
              onChange={(e) => setSearchFarmers(e.target.value)}
              className="w-full max-w-md mb-6 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {filteredFarmers.length === 0 ? (
              <p className="text-gray-600 text-center py-10">No farmers found.</p>
            ) : (
              <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Username</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Phone</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Location</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredFarmers.map((f) => (
                      <tr key={f._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{f.name || '-'}</td>
                        <td className="px-6 py-4">{f.username}</td>
                        <td className="px-6 py-4">{f.phone || '-'}</td>
                        <td className="px-6 py-4">
                          {f.village || f.district || f.state ? (
                            <>
                              {f.village && `${f.village}, `}
                              {f.district && `${f.district}, `}
                              {f.state}
                            </>
                          ) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(f.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Buyers Tab */}
        {activeTab === 'buyers' && (
          <div>
            <input
              type="text"
              placeholder="Search buyers by name or username..."
              value={searchBuyers}
              onChange={(e) => setSearchBuyers(e.target.value)}
              className="w-full max-w-md mb-6 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {filteredBuyers.length === 0 ? (
              <p className="text-gray-600 text-center py-10">No buyers found.</p>
            ) : (
              <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Username</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Phone</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Location</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredBuyers.map((b) => (
                      <tr key={b._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{b.name || '-'}</td>
                        <td className="px-6 py-4">{b.username}</td>
                        <td className="px-6 py-4">{b.phone || '-'}</td>
                        <td className="px-6 py-4">{b.city || b.state || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(b.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Crops Tab */}
        {activeTab === 'crops' && (
          <div>
            <input
              type="text"
              placeholder="Search crops by name or variety..."
              value={searchCrops}
              onChange={(e) => setSearchCrops(e.target.value)}
              className="w-full max-w-md mb-6 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {filteredCrops.length === 0 ? (
              <p className="text-gray-600 text-center py-10">No crops found.</p>
            ) : (
              <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Variety</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Qty (kg)</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Price/kg</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Farmer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredCrops.map((c) => (
                      <tr key={c._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{c.name}</td>
                        <td className="px-6 py-4">{c.variety || '-'}</td>
                        <td className="px-6 py-4">{c.quantityKg} kg</td>
                        <td className="px-6 py-4">₹{c.pricePerKg}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            c.status === 'available' ? 'bg-green-100 text-green-800' :
                            c.status === 'sold' ? 'bg-gray-100 text-gray-800' :
                            'bg-orange-100 text-orange-800'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">{c.farmer?.name || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab - All Orders on Platform */}
        {activeTab === 'orders' && (
          <div>
            <input
              type="text"
              placeholder="Search orders by crop, buyer or farmer name..."
              value={searchOrders}
              onChange={(e) => setSearchOrders(e.target.value)}
              className="w-full max-w-md mb-6 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            {filteredOrders.length === 0 ? (
              <p className="text-gray-600 text-center py-10">
                {orders.length === 0 ? 'No orders found on the platform.' : 'No orders match your search.'}
              </p>
            ) : (
              <div className="overflow-x-auto bg-white rounded-xl shadow border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Crop</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Quantity</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Total</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Buyer</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Farmer</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredOrders.map((o) => (
                      <tr key={o._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium">{o.crop?.name || 'Deleted Crop'}</td>
                        <td className="px-6 py-4">{o.quantityKg} kg</td>
                        <td className="px-6 py-4">₹{o.totalPrice?.toLocaleString() || '-'}</td>
                        <td className="px-6 py-4">{o.buyer?.name || '-'}<br />
                          <span className="text-xs text-gray-500">{o.buyer?.phone || ''}</span>
                        </td>
                        <td className="px-6 py-4">{o.farmer?.name || '-'}<br />
                          <span className="text-xs text-gray-500">{o.farmer?.phone || ''}</span>
                        </td>
                        <td className="px-6 py-4">{getStatusBadge(o.status)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(o.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}