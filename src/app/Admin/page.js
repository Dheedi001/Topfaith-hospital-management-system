'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import style from './Admin.module.css';
import User from './user.png';

let Pie, Bar, ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend;
let chartJsAvailable = true;
try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ({ Pie, Bar } = require('react-chartjs-2'));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ({ Chart: ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend } = require('chart.js'));
    ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);
} catch (e) {
    chartJsAvailable = false;
}

// Both the Pie and Bar (histogram) charts use the same data, which comes from these state variables:
// - roomsAvailable
// - loginHistory.length
// - admissionHistory.length
// - expenditureHistory.length
// These are set by the API call in useEffect and updated in React state.
// When the state changes, both charts automatically update to reflect the new data.
// This ensures both charts always show the same, current information.

export default function Admin() {
    const router = useRouter();
    const [loginHistory, setLoginHistory] = useState([]);
    const [admissionHistory, setAdmissionHistory] = useState([]);
    const [expenditureHistory, setExpenditureHistory] = useState([]);
    const [roomsAvailable, setRoomsAvailable] = useState(null);
    const [loading, setLoading] = useState(true);

    // Tab state
    const [activeTab, setActiveTab] = useState('login');

    useEffect(() => {
        setLoading(true);
        fetch('/api/admin-db')
            .then(res => res.json())
            .then(data => {
                // Fallback demo data if db.json is empty or missing keys
                const fallback = {
                    loginHistory: [
                        { id: 1, user: 'admin', time: '2024-06-01 10:00', ip: '127.0.0.1', status: 'Success' },
                        { id: 2, user: 'doctor1', time: '2024-06-02 09:30', ip: '127.0.0.2', status: 'Success' }
                    ],
                    admissionHistory: [
                        { id: 1, patient: 'John Doe', date: '2024-06-01', department: 'Cardiology', status: 'Admitted' },
                        { id: 2, patient: 'Jane Smith', date: '2024-06-02', department: 'Neurology', status: 'Admitted' }
                    ],
                    expenditureHistory: [
                        { id: 1, date: '2024-06-01', category: 'Supplies', amount: 500 },
                        { id: 2, date: '2024-06-02', category: 'Maintenance', amount: 300 }
                    ],
                    roomsAvailable: 12
                };
                setLoginHistory(Array.isArray(data.loginHistory) && data.loginHistory.length ? data.loginHistory : fallback.loginHistory);
                setAdmissionHistory(Array.isArray(data.admissionHistory) && data.admissionHistory.length ? data.admissionHistory : fallback.admissionHistory);
                setExpenditureHistory(Array.isArray(data.expenditureHistory) && data.expenditureHistory.length ? data.expenditureHistory : fallback.expenditureHistory);
                setRoomsAvailable(
                    typeof data.roomsAvailable === 'number' ? data.roomsAvailable : fallback.roomsAvailable
                );
                setLoading(false);
            })
            .catch(() => {
                // Use fallback demo data on error
                setLoginHistory([
                    { id: 1, user: 'admin', time: '2024-06-01 10:00', ip: '127.0.0.1', status: 'Success' },
                    { id: 2, user: 'doctor1', time: '2024-06-02 09:30', ip: '127.0.0.2', status: 'Success' }
                ]);
                setAdmissionHistory([
                    { id: 1, patient: 'John Doe', date: '2024-06-01', department: 'Cardiology', status: 'Admitted' },
                    { id: 2, patient: 'Jane Smith', date: '2024-06-02', department: 'Neurology', status: 'Admitted' }
                ]);
                setExpenditureHistory([
                    { id: 1, date: '2024-06-01', category: 'Supplies', amount: 500 },
                    { id: 2, date: '2024-06-02', category: 'Maintenance', amount: 300 }
                ]);
                setRoomsAvailable(12);
                setLoading(false);
            });
    }, []);

    const handleLogout = () => {
        router.push('/');
    };

    // Card data for quick stats
    const stats = [
        {
            label: 'Rooms Available',
            value: roomsAvailable === null ? '...' : roomsAvailable,
            bg: '#e3f2fd',
            color: '#314991'
        },
        {
            label: 'Total Logins',
            value: loginHistory.length,
            bg: '#f3e5f5',
            color: '#7b1fa2'
        },
        {
            label: 'Admissions',
            value: admissionHistory.length,
            bg: '#e8f5e9',
            color: '#388e3c'
        },
        {
            label: 'Expenditures',
            value: expenditureHistory.length,
            bg: '#fff3e0',
            color: '#f57c00'
        }
    ];

    // Tab content
    const renderTabContent = () => {
        if (loading) return <div style={{padding: '32px 0'}}>Loading...</div>;
        if (activeTab === 'login') {
            return (
                <table className={style.AdminTable}>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Time</th>
                            <th>IP Address</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loginHistory.map(entry => (
                            <tr key={entry.id}>
                                <td>{entry.user}</td>
                                <td>{entry.time}</td>
                                <td>{entry.ip}</td>
                                <td style={{ color: entry.status === 'Success' ? 'green' : 'red' }}>{entry.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        if (activeTab === 'admission') {
            return (
                <table className={style.AdminTable}>
                    <thead>
                        <tr>
                            <th>Patient</th>
                            <th>Date</th>
                            <th>Department</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {admissionHistory.map(entry => (
                            <tr key={entry.id}>
                                <td>{entry.patient}</td>
                                <td>{entry.date}</td>
                                <td>{entry.department}</td>
                                <td style={{ color: entry.status === 'Admitted' ? 'green' : 'gray' }}>{entry.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        if (activeTab === 'expenditure') {
            return (
                <table className={style.AdminTable}>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Category</th>
                            <th>Amount ($)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenditureHistory.map(entry => (
                            <tr key={entry.id}>
                                <td>{entry.date}</td>
                                <td>{entry.category}</td>
                                <td>{entry.amount.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            );
        }
        return null;
    };

    // Example login function (call this when user logs in)
    async function logLogin({ user, time, ip, status }) {
        await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user, time, ip, status })
        });
    }

    return (
        <div className={style.AdminRedesign}>
            {/* Top Navigation Bar */}
            <header className={style.AdminNavBar} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#314991',
                color: '#fff',
                padding: '0 32px',
                height: '64px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <img src={User.src} alt="Admin" style={{ width: 38, height: 38, borderRadius: '50%', background: '#fff', objectFit: 'cover' }} />
                    <span style={{ fontWeight: 700, fontSize: '1.3rem', letterSpacing: '1px' }}>Admin Dashboard</span>
                </div>
                <button
                    onClick={handleLogout}
                    style={{
                        background: '#fff',
                        color: '#314991',
                        border: '1px solid #314991',
                        borderRadius: '6px',
                        padding: '7px 22px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: '1rem',
                        transition: 'background 0.2s, color 0.2s'
                    }}
                    onMouseOver={e => {
                        e.currentTarget.style.background = '#314991';
                        e.currentTarget.style.color = '#fff';
                    }}
                    onMouseOut={e => {
                        e.currentTarget.style.background = '#fff';
                        e.currentTarget.style.color = '#314991';
                    }}
                >Logout</button>
            </header>

            {/* Welcome and Stats */}
            <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px' }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <h1 style={{ fontWeight: 800, fontSize: '2.1rem', color: '#314991', marginBottom: 8 }}>Welcome, Admin</h1>
                    <div style={{ color: '#607d8b', fontSize: '1.1rem' }}>Manage hospital operations and view analytics at a glance.</div>
                </div>
                {/* Stats Cards */}
                <div style={{
                    display: 'flex',
                    gap: '24px',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {stats.map(stat => (
                        <div key={stat.label} style={{
                            background: stat.bg,
                            color: stat.color,
                            minWidth: 180,
                            minHeight: 90,
                            borderRadius: 12,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '1.3rem',
                            padding: '18px 0'
                        }}>
                            <div style={{ fontSize: '2rem', marginBottom: 6 }}>{stat.value}</div>
                            <div style={{ fontSize: '1rem', fontWeight: 500 }}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Charts Row */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {/* Bar Chart (now bigger and longer) */}
                    <div style={{
                        flex: '2 1 820px',
                        minWidth: 600,
                        maxWidth: 900,
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: 40,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                    }}>
                        <h3 style={{ textAlign: 'center', color: '#314991', marginBottom: 18, fontWeight: 700 }}>Data Overview (Bar Chart)</h3>
                        {chartJsAvailable && Bar ? (
                            <Bar
                                data={{
                                    labels: ['Rooms', 'Logins', 'Admissions', 'Expenditures'],
                                    datasets: [
                                        {
                                            label: 'Count',
                                            data: [
                                                roomsAvailable === null ? 0 : roomsAvailable,
                                                loginHistory.length,
                                                admissionHistory.length,
                                                expenditureHistory.length
                                            ],
                                            backgroundColor: [
                                                '#42a5f5',
                                                '#ab47bc',
                                                '#66bb6a',
                                                '#ffa726'
                                            ],
                                            borderRadius: 8,
                                            maxBarThickness: 64
                                        }
                                    ]
                                }}
                                options={{
                                    responsive: true,
                                    plugins: {
                                        legend: { display: false },
                                    },
                                    scales: {
                                        x: {
                                            grid: { display: false },
                                            ticks: { font: { size: 16 } }
                                        },
                                        y: {
                                            beginAtZero: true,
                                            grid: { color: '#e0e0e0' },
                                            ticks: { font: { size: 16 }, stepSize: 1 }
                                        }
                                    }
                                }}
                                width={800}
                                height={320}
                            />
                        ) : (
                            <div style={{ color: '#c62828', textAlign: 'center', fontWeight: 500 }}>
                                Bar chart unavailable. Please install <code>chart.js</code> and <code>react-chartjs-2</code>.
                            </div>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div style={{
                    background: '#fff',
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    padding: '0 0 32px 0'
                }}>
                    <div style={{
                        display: 'flex',
                        borderBottom: '1px solid #e0e0e0',
                        marginBottom: 0
                    }}>
                        <button
                            className={activeTab === 'login' ? style.AdminTabActive : style.AdminTab}
                            style={{
                                flex: 1,
                                padding: '18px 0',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === 'login' ? '3px solid #314991' : '3px solid transparent',
                                color: activeTab === 'login' ? '#314991' : '#607d8b',
                                fontWeight: 700,
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                                transition: 'color 0.2s, border-bottom 0.2s'
                            }}
                            onClick={() => setActiveTab('login')}
                        >Login History</button>
                        <button
                            className={activeTab === 'admission' ? style.AdminTabActive : style.AdminTab}
                            style={{
                                flex: 1,
                                padding: '18px 0',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === 'admission' ? '3px solid #314991' : '3px solid transparent',
                                color: activeTab === 'admission' ? '#314991' : '#607d8b',
                                fontWeight: 700,
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                                transition: 'color 0.2s, border-bottom 0.2s'
                            }}
                            onClick={() => setActiveTab('admission')}
                        >Admission History</button>
                        <button
                            className={activeTab === 'expenditure' ? style.AdminTabActive : style.AdminTab}
                            style={{
                                flex: 1,
                                padding: '18px 0',
                                background: 'none',
                                border: 'none',
                                borderBottom: activeTab === 'expenditure' ? '3px solid #314991' : '3px solid transparent',
                                color: activeTab === 'expenditure' ? '#314991' : '#607d8b',
                                fontWeight: 700,
                                fontSize: '1.1rem',
                                cursor: 'pointer',
                                transition: 'color 0.2s, border-bottom 0.2s'
                            }}
                            onClick={() => setActiveTab('expenditure')}
                        >Expenditure History</button>
                    </div>
                    <div style={{ padding: '24px 24px 0 24px', minHeight: 320 }}>
                        {renderTabContent()}
                    </div>
                </div>
            </main>
        </div>
    );
}


