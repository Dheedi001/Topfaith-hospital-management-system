'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import style from './Admin.module.css';
import User from './user.png';

let Pie, Bar, ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend;
let chartJsAvailable = true;

// Only load chart libraries on client side
if (typeof window !== 'undefined') {
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        ({ Pie, Bar } = require('react-chartjs-2'));
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        ({ Chart: ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend } = require('chart.js'));
        if (ChartJS) ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);
    } catch (e) {
        chartJsAvailable = false;
    }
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

    // Add state for feedback "View More"
    const [feedbackExpanded, setFeedbackExpanded] = useState(false);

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

    // Add Room handler
    const handleAddRoom = () => {
        setRoomsAvailable(prev => (prev === null ? 1 : prev + 1));
    };

    // Generate Report handler
    const handleGenerateReport = () => {
        const csv = [
            ['Metric', 'Value'],
            ['Rooms Available', roomsAvailable === null ? '' : roomsAvailable],
            ['Total Logins', loginHistory.length],
            ['Admissions', admissionHistory.length],
            ['Expenditures', expenditureHistory.length]
        ].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'admin_report.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // Contact Support handler
    const handleContactSupport = () => {
        window.location.href = 'mailto:support@hospital.com?subject=Admin%20Support%20Request';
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

    // Recent Activity summary
    const recentLogin = loginHistory[loginHistory.length - 1];
    const recentAdmission = admissionHistory[admissionHistory.length - 1];
    const recentExpenditure = expenditureHistory[expenditureHistory.length - 1];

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

    // Demo/mock data for new sections
    const staffList = [
        { id: 1, name: 'Dr. Alice', role: 'Cardiologist', status: 'Active' },
        { id: 2, name: 'Nurse Bob', role: 'Nurse', status: 'Active' },
        { id: 3, name: 'Dr. Carol', role: 'Neurologist', status: 'On Leave' }
    ];
    const patientList = [
        { id: 1, name: 'John Doe', admitted: '2024-06-01', room: '101', status: 'Admitted' },
        { id: 2, name: 'Jane Smith', admitted: '2024-06-02', room: '102', status: 'Admitted' }
    ];
    const roomList = [
        { id: 101, type: 'Single', status: 'Occupied' },
        { id: 102, type: 'Double', status: 'Occupied' },
        { id: 103, type: 'Single', status: 'Available' }
    ];
    const financials = [
        { month: 'June 2024', income: 12000, expenses: 8000, profit: 4000 },
        { month: 'May 2024', income: 11000, expenses: 7500, profit: 3500 }
    ];
    const announcements = [
        { id: 1, date: '2024-06-03', message: 'Fire drill scheduled for June 10.' },
        { id: 2, date: '2024-06-01', message: 'COVID-19 protocols updated.' }
    ];
    const systemLogs = [
        { id: 1, time: '2024-06-03 09:00', event: 'Backup completed.' },
        { id: 2, time: '2024-06-02 18:30', event: 'User doctor1 logged in.' }
    ];

    // More demo/mock data for additional content
    const appointments = [
        { id: 1, patient: 'John Doe', doctor: 'Dr. Alice', date: '2024-06-05', time: '10:00', status: 'Scheduled' },
        { id: 2, patient: 'Jane Smith', doctor: 'Dr. Carol', date: '2024-06-06', time: '14:00', status: 'Completed' }
    ];
    const inventory = [
        { id: 1, item: 'Syringes', quantity: 120, status: 'Sufficient' },
        { id: 2, item: 'Masks', quantity: 30, status: 'Low' },
        { id: 3, item: 'Gloves', quantity: 200, status: 'Sufficient' }
    ];
    const feedbacks = [
        { id: 1, patient: 'John Doe', date: '2024-06-02', message: 'Great service!', rating: 5 },
        { id: 2, patient: 'Jane Smith', date: '2024-06-03', message: 'Room was clean.', rating: 4 },
        { id: 3, patient: 'Alice Brown', date: '2024-06-04', message: 'Staff was rude.', rating: 2 },
        { id: 4, patient: 'Bob Lee', date: '2024-06-04', message: 'Wait time was too long.', rating: 1 },
        { id: 5, patient: 'Carlos Vega', date: '2024-06-05', message: 'Doctors are very professional.', rating: 5 },
        { id: 6, patient: 'Diana Prince', date: '2024-06-05', message: 'Food quality could be better.', rating: 3 },
        { id: 7, patient: 'Eve Adams', date: '2024-06-06', message: 'Very satisfied with the care.', rating: 5 },
        { id: 8, patient: 'Frank Miller', date: '2024-06-06', message: 'Billing was confusing.', rating: 2 },
        { id: 9, patient: 'Grace Kim', date: '2024-06-07', message: 'Nurses were attentive.', rating: 4 },
        { id: 10, patient: 'Henry Ford', date: '2024-06-07', message: 'Room was noisy at night.', rating: 2 },
        { id: 11, patient: 'Ivy Chen', date: '2024-06-08', message: 'Excellent facilities.', rating: 5 },
        { id: 12, patient: 'Jack Black', date: '2024-06-08', message: 'Discharge process was slow.', rating: 3 },
        { id: 13, patient: 'Karen White', date: '2024-06-09', message: 'Staff explained everything well.', rating: 4 },
        { id: 14, patient: 'Leo Green', date: '2024-06-09', message: 'Parking was difficult.', rating: 2 },
        { id: 15, patient: 'Mona Lisa', date: '2024-06-10', message: 'Very clean environment.', rating: 5 },
        { id: 16, patient: 'Nate Silver', date: '2024-06-10', message: 'Had to wait for my appointment.', rating: 3 },
        { id: 17, patient: 'Olivia Blue', date: '2024-06-11', message: 'Doctors listened to my concerns.', rating: 5 },
        { id: 18, patient: 'Paul Red', date: '2024-06-11', message: 'Uncomfortable bed.', rating: 2 },
        { id: 19, patient: 'Quinn Violet', date: '2024-06-12', message: 'Quick and efficient service.', rating: 5 },
        { id: 20, patient: 'Rita Orange', date: '2024-06-12', message: 'Staff seemed overwhelmed.', rating: 3 },
        { id: 21, patient: 'Sam Indigo', date: '2024-06-13', message: 'Would recommend to others.', rating: 5 },
        { id: 22, patient: 'Tina Yellow', date: '2024-06-13', message: 'Restroom was not clean.', rating: 1 },
        { id: 23, patient: 'Uma Pink', date: '2024-06-14', message: 'Friendly reception.', rating: 4 },
        { id: 24, patient: 'Victor Gray', date: '2024-06-14', message: 'Medication was delayed.', rating: 2 },
        { id: 25, patient: 'Wendy Brown', date: '2024-06-15', message: 'Great experience overall.', rating: 5 }
    ];
    const insuranceClaims = [
        { id: 1, patient: 'John Doe', provider: 'HealthPlus', amount: 500, status: 'Approved' },
        { id: 2, patient: 'Jane Smith', provider: 'MediCare', amount: 300, status: 'Pending' }
    ];
    const emergencyContacts = [
        { id: 1, department: 'Fire', phone: '101' },
        { id: 2, department: 'Ambulance', phone: '102' },
        { id: 3, department: 'Police', phone: '100' }
    ];

    // Handlers for "Add" and "View All" (demo)
    const handleAdd = (type) => alert(`Add new ${type} (demo)`);
    // Only override for feedback, others remain demo
    const handleViewAll = (type) => {
        if (type === 'feedback') {
            setFeedbackExpanded((prev) => !prev);
        } else {
            alert(`View all ${type} (demo)`);
        }
    };

    // Pie chart for feedback sentiment
    const positiveCount = feedbacks.filter(f => f.rating >= 4).length;
    const negativeCount = feedbacks.filter(f => f.rating < 4).length;

    return (
        <div className={style.AdminRedesign} style={{background: '#f8fafc'}}>
            {/* Top Navigation Bar */}
            <header className={style.AdminNavBar} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#314991',
                color: '#fff',
                padding: '0 32px',
                height: '64px',
                boxShadow: '0 4px 16px rgba(49,73,145,0.10)'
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
                        transition: 'background 0.2s, color 0.2s',
                        boxShadow: '0 2px 8px rgba(49,73,145,0.08)'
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
            <main style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 16px 32px 16px' }}>
                <div style={{ textAlign: 'center', marginBottom: 36 }}>
                    <h1 style={{ fontWeight: 900, fontSize: '2.3rem', color: '#314991', marginBottom: 8, letterSpacing: '1px' }}>Welcome, Admin</h1>
                    <div style={{ color: '#607d8b', fontSize: '1.13rem', fontWeight: 500 }}>Manage hospital operations and view analytics at a glance.</div>
                </div>
                {/* Stats Cards */}
                <div style={{
                    display: 'flex',
                    gap: '28px',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    marginBottom: 44
                }}>
                    {stats.map(stat => (
                        <div key={stat.label} style={{
                            background: stat.bg,
                            color: stat.color,
                            minWidth: 180,
                            minHeight: 90,
                            borderRadius: 16,
                            boxShadow: '0 4px 16px rgba(49,73,145,0.07)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '1.3rem',
                            padding: '22px 0',
                            transition: 'transform 0.15s, box-shadow 0.15s',
                            cursor: 'pointer'
                        }}
                        onMouseOver={e => {
                            e.currentTarget.style.transform = 'translateY(-2px) scale(1.03)';
                            e.currentTarget.style.boxShadow = '0 8px 24px rgba(49,73,145,0.13)';
                        }}
                        onMouseOut={e => {
                            e.currentTarget.style.transform = '';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(49,73,145,0.07)';
                        }}
                        >
                            <div style={{ fontSize: '2.2rem', marginBottom: 6 }}>{stat.value}</div>
                            <div style={{ fontSize: '1.04rem', fontWeight: 600 }}>{stat.label}</div>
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

                {/* Recent Activity Section */}
                <div style={{
                    background: '#f5f7fa',
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    padding: '28px 32px',
                    marginBottom: 40,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'space-between',
                    alignItems: 'flex-start'
                }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <h3 style={{ color: '#314991', fontWeight: 700, marginBottom: 10 }}>Recent Login</h3>
                        {recentLogin ? (
                            <div>
                                <div><b>User:</b> {recentLogin.user}</div>
                                <div><b>Time:</b> {recentLogin.time}</div>
                                <div><b>Status:</b> <span style={{ color: recentLogin.status === 'Success' ? 'green' : 'red' }}>{recentLogin.status}</span></div>
                            </div>
                        ) : <div>No recent logins.</div>}
                    </div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <h3 style={{ color: '#388e3c', fontWeight: 700, marginBottom: 10 }}>Recent Admission</h3>
                        {recentAdmission ? (
                            <div>
                                <div><b>Patient:</b> {recentAdmission.patient}</div>
                                <div><b>Date:</b> {recentAdmission.date}</div>
                                <div><b>Department:</b> {recentAdmission.department}</div>
                            </div>
                        ) : <div>No recent admissions.</div>}
                    </div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <h3 style={{ color: '#f57c00', fontWeight: 700, marginBottom: 10 }}>Recent Expenditure</h3>
                        {recentExpenditure ? (
                            <div>
                                <div><b>Category:</b> {recentExpenditure.category}</div>
                                <div><b>Date:</b> {recentExpenditure.date}</div>
                                <div><b>Amount:</b> ${recentExpenditure.amount.toLocaleString()}</div>
                            </div>
                        ) : <div>No recent expenditures.</div>}
                    </div>
                </div>

                {/* Quick Actions Panel */}
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        marginBottom: 40,
                    }}
                >
                    <div
                        style={{
                            background: '#e3f2fd',
                            borderRadius: 12,
                            padding: '28px 32px',
                            minWidth: 260,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            display: 'flex',
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            gap: 16,
                            alignItems: 'stretch',
                            justifyContent: 'center',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                                minWidth: 180,
                                flex: '1 1 180px',
                            }}
                        >
                            <h3 style={{ color: '#314991', fontWeight: 700, marginBottom: 8, textAlign: 'center' }}>Quick Actions</h3>
                            <button
                                style={{
                                    background: '#314991',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={handleAddRoom}
                            >Add Room</button>
                            <button
                                style={{
                                    background: '#388e3c',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={handleGenerateReport}
                            >Generate Report</button>
                            <button
                                style={{
                                    background: '#f57c00',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={handleContactSupport}
                            >Contact Support</button>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 12,
                                minWidth: 180,
                                flex: '1 1 180px',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <div style={{ height: 32 }} /> {/* Spacer for alignment */}
                            <button
                                style={{
                                    background: '#ab47bc',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => alert('Add Staff (demo)')}
                            >Add Staff</button>
                            <button
                                style={{
                                    background: '#1976d2',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => alert('Schedule Appointment (demo)')}
                            >Schedule Appointment</button>
                            <button
                                style={{
                                    background: '#8d6e63',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => alert('Order Inventory (demo)')}
                            >Order Inventory</button>
                            <button
                                style={{
                                    background: '#0097a7',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => alert('Process Insurance Claim (demo)')}
                            >Process Insurance Claim</button>
                            <button
                                style={{
                                    background: '#d84315',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '10px 24px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    transition: 'background 0.2s',
                                }}
                                onClick={() => alert('Emergency Alert (demo)')}
                            >Emergency Alert</button>
                        </div>
                    </div>
                </div>
                {/* --- Hospital Admin Content Sections --- */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {/* Staff Management */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#314991', fontWeight: 700}}>Staff Management</h3>
                            <button onClick={() => handleAdd('staff')} style={{
                                background: '#314991', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {staffList.map(staff => (
                                    <tr key={staff.id}>
                                        <td>{staff.name}</td>
                                        <td>{staff.role}</td>
                                        <td style={{color: staff.status === 'Active' ? 'green' : '#f57c00'}}>{staff.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('staff')}} style={{color: '#314991', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Patient Management */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#388e3c', fontWeight: 700}}>Patient Management</h3>
                            <button onClick={() => handleAdd('patient')} style={{
                                background: '#388e3c', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Admitted</th>
                                    <th>Room</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {patientList.map(p => (
                                    <tr key={p.id}>
                                        <td>{p.name}</td>
                                        <td>{p.admitted}</td>
                                        <td>{p.room}</td>
                                        <td style={{color: p.status === 'Admitted' ? 'green' : '#607d8b'}}>{p.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('patients')}} style={{color: '#388e3c', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Room Management */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#42a5f5', fontWeight: 700}}>Room Management</h3>
                            <button onClick={() => handleAdd('room')} style={{
                                background: '#42a5f5', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Room</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {roomList.map(r => (
                                    <tr key={r.id}>
                                        <td>{r.id}</td>
                                        <td>{r.type}</td>
                                        <td style={{color: r.status === 'Available' ? 'green' : '#f57c00'}}>{r.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('rooms')}} style={{color: '#42a5f5', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                </div>

                {/* Financial Overview, Announcements, System Logs */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {/* Financial Overview */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#f57c00', fontWeight: 700}}>Financial Overview</h3>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Income</th>
                                    <th>Expenses</th>
                                    <th>Profit</th>
                                </tr>
                            </thead>
                            <tbody>
                                {financials.map(f => (
                                    <tr key={f.month}>
                                        <td>{f.month}</td>
                                        <td>${f.income.toLocaleString()}</td>
                                        <td>${f.expenses.toLocaleString()}</td>
                                        <td style={{color: f.profit >= 0 ? 'green' : 'red'}}>${f.profit.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('financials')}} style={{color: '#f57c00', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Announcements */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#ab47bc', fontWeight: 700}}>Announcements</h3>
                            <button onClick={() => handleAdd('announcement')} style={{
                                background: '#ab47bc', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <ul style={{paddingLeft: 18, margin: 0, fontSize: '0.97rem'}}>
                            {announcements.map(a => (
                                <li key={a.id} style={{marginBottom: 6}}>
                                    <span style={{color: '#607d8b', fontSize: '0.93rem'}}>{a.date}:</span> {a.message}
                            </li>
                            ))}
                        </ul>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('announcements')}} style={{color: '#ab47bc', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* System Logs */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#607d8b', fontWeight: 700}}>System Logs</h3>
                        </div>
                        <ul style={{paddingLeft: 18, margin: 0, fontSize: '0.97rem'}}>
                            {systemLogs.map(log => (
                                <li key={log.id} style={{marginBottom: 6}}>
                                    <span style={{color: '#607d8b', fontSize: '0.93rem'}}>{log.time}:</span> {log.event}
                            </li>
                            ))}
                        </ul>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('system logs')}} style={{color: '#607d8b', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                </div>
                {/* --- End Hospital Admin Content Sections --- */}

                {/* Additional Content Sections */}
                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {/* Appointments */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#1976d2', fontWeight: 700}}>Appointments</h3>
                            <button onClick={() => handleAdd('appointment')} style={{
                                background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Doctor</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {appointments.map(a => (
                                    <tr key={a.id}>
                                        <td>{a.patient}</td>
                                        <td>{a.doctor}</td>
                                        <td>{a.date} {a.time}</td>
                                        <td style={{color: a.status === 'Scheduled' ? '#1976d2' : 'green'}}>{a.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('appointments')}} style={{color: '#1976d2', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Inventory */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#8d6e63', fontWeight: 700}}>Inventory</h3>
                            <button onClick={() => handleAdd('inventory item')} style={{
                                background: '#8d6e63', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventory.map(i => (
                                    <tr key={i.id}>
                                        <td>{i.item}</td>
                                        <td>{i.quantity}</td>
                                        <td style={{color: i.status === 'Sufficient' ? 'green' : '#f57c00'}}>{i.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('inventory')}} style={{color: '#8d6e63', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Patient Feedback */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 16,
                        boxShadow: '0 4px 16px rgba(198,40,40,0.07)',
                        padding: '28px 28px 18px 28px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400,
                        transition: 'box-shadow 0.15s'
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#c62828', fontWeight: 800, letterSpacing: '0.5px'}}>Patient Feedback</h3>
                        </div>
                        {/* Review Pie Chart */}
                        <div style={{marginBottom: 18, display: 'flex', justifyContent: 'center'}}>
                            {chartJsAvailable && Pie ? (
                                <Pie
                                    data={{
                                        labels: ['Positive', 'Negative'],
                                        datasets: [{
                                            data: [positiveCount, negativeCount],
                                            backgroundColor: ['#66bb6a', '#ef5350'],
                                            borderWidth: 1
                                        }]
                                    }}
                                    options={{
                                        plugins: {
                                            legend: { display: true, position: 'bottom' }
                                        }
                                    }}
                                    width={160}
                                    height={160}
                                />
                            ) : (
                                <div style={{ color: '#c62828', textAlign: 'center', fontWeight: 500, fontSize: '0.97rem' }}>
                                    Pie chart unavailable.
                                </div>
                            )}
                        </div>
                        <ul style={{paddingLeft: 18, margin: 0, fontSize: '1.01rem'}}>
                            {(feedbackExpanded ? feedbacks : feedbacks.slice(0,2)).map(f => (
                                <li key={f.id} style={{
                                    marginBottom: 8,
                                    background: '#fbe9e7',
                                    borderRadius: 8,
                                    padding: '8px 12px',
                                    boxShadow: '0 1px 4px rgba(198,40,40,0.04)'
                                }}>
                                    <span style={{color: '#607d8b', fontSize: '0.93rem'}}>{f.date}:</span> <b>{f.patient}</b> - {f.message} <span style={{color: '#fbc02d'}}>({f.rating}★)</span>
                                </li>
                            ))}
                        </ul>
                        <div style={{textAlign: 'right', marginTop: 8}}>
                            <a
                                href="#"
                                onClick={e => {e.preventDefault(); handleViewAll('feedback')}}
                                style={{
                                    color: '#c62828',
                                    fontWeight: 600,
                                    fontSize: '1.01rem',
                                    textDecoration: 'underline',
                                    cursor: 'pointer'
                                }}
                            >
                                {feedbackExpanded ? 'Show Less' : 'View More'}
                            </a>
                        </div>
                        {/* Comment Display Section */}
                        <div style={{
                            marginTop: 18,
                            background: '#fff8e1',
                            borderRadius: 8,
                            padding: '10px 12px',
                            boxShadow: '0 1px 4px rgba(251,192,45,0.06)',
                            maxHeight: 120,
                            overflowY: 'auto'
                        }}>
                            <div style={{fontWeight: 700, color: '#c62828', marginBottom: 6, fontSize: '1.01rem'}}>All Comments</div>
                            {feedbacks.length === 0 ? (
                                <div style={{color: '#607d8b'}}>No feedback yet.</div>
                            ) : (
                                feedbacks.map(f => (
                                    <div key={f.id} style={{
                                        borderBottom: '1px solid #ffe0b2',
                                        padding: '4px 0',
                                        fontSize: '0.98rem'
                                    }}>
                                        <span style={{color: '#607d8b', fontSize: '0.93rem'}}>{f.date}:</span> <b>{f.patient}</b>: {f.message}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 32,
                    justifyContent: 'center',
                    marginBottom: 40
                }}>
                    {/* Insurance Claims */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#0097a7', fontWeight: 700}}>Insurance Claims</h3>
                            <button onClick={() => handleAdd('insurance claim')} style={{
                                background: '#0097a7', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer'
                            }}>Add</button>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Provider</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {insuranceClaims.map(c => (
                                    <tr key={c.id}>
                                        <td>{c.patient}</td>
                                        <td>{c.provider}</td>
                                        <td>${c.amount}</td>
                                        <td style={{color: c.status === 'Approved' ? 'green' : '#f57c00'}}>{c.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('insurance claims')}} style={{color: '#0097a7', fontWeight: 500}}>View All</a>
                        </div>
                    </div>
                    {/* Emergency Contacts */}
                    <div style={{
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        padding: '24px 24px 16px 24px',
                        minWidth: 320,
                        flex: '1 1 340px',
                        maxWidth: 400
                    }}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10}}>
                            <h3 style={{color: '#d84315', fontWeight: 700}}>Emergency Contacts</h3>
                        </div>
                        <table style={{width: '100%', fontSize: '0.97rem'}}>
                            <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Phone</th>
                                </tr>
                            </thead>
                            <tbody>
                                {emergencyContacts.map(ec => (
                                    <tr key={ec.id}>
                                        <td>{ec.department}</td>
                                        <td>{ec.phone}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{textAlign: 'right', marginTop: 6}}>
                            <a href="#" onClick={e => {e.preventDefault(); handleViewAll('emergency contacts')}} style={{color: '#d84315', fontWeight: 500}}>View All</a>
                        </div>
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

                {/* System Info Card */}
                <div style={{
                    marginTop: 48,
                    marginBottom: 24,
                    background: '#f3e5f5',
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                    padding: '24px 32px',
                    textAlign: 'center',
                    color: '#7b1fa2'
                }}>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>System Info</div>
                    <div>Hospital Management System v1.0.0</div>
                    <div>Uptime: 12 days 4 hours (mocked)</div>
                </div>
            </main>
        </div>
    );
}


