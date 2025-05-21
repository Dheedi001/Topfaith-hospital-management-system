'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import style from './Admin.module.css';
import User from './user.png';
// import (useRouter)

export default function Admin(){
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // --- Fetch data from API endpoints (MySQL-backed) ---
    const [loginHistory, setLoginHistory] = useState([]);
    const [admissionHistory, setAdmissionHistory] = useState([]);
    const [expenditureHistory, setExpenditureHistory] = useState([]);
    const [roomsAvailable, setRoomsAvailable] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/admin/login-history').then(res => res.json()),
            fetch('/api/admin/admission-history').then(res => res.json()),
            fetch('/api/admin/expenditure-history').then(res => res.json()),
            fetch('/api/admin/rooms-available').then(res => res.json())
        ]).then(([login, admission, expenditure, rooms]) => {
            setLoginHistory(login);
            setAdmissionHistory(admission);
            setExpenditureHistory(expenditure);
            setRoomsAvailable(rooms.available);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const handleLogout = () => {
        router.push('/');
    };

    const handleMenuClick = (path) => {
        router.push(path);
    };

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    return(
        <div className={style.Admin}>
            <div className={style.MainHeader} style={{ background: '#314991', color: '#fff' }}>
                <div className={style.Header}>
                    <div className={style.Profile}>
                        <img src={User.src}></img>
                    </div>
                    Admin Dashboard
                    <div className={style.LogOut}>
                        <button 
                            onClick={handleLogout}
                            style={{
                                background: '#fff',
                                color: '#314991',
                                border: '1px solid #314991',
                                borderRadius: '6px',
                                padding: '6px 18px',
                                fontWeight: 600,
                                cursor: 'pointer',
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
                    </div>
                </div>
            </div>
            <div 
                className={style.AdminContainer}
                style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    width: '100%',
                    height: '100%',
                }}
            >
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    minWidth: sidebarOpen ? '180px' : '44px',
                    transition: 'min-width 0.3s',
                    marginRight: '24px',
                    height: '100%',
                }}>
                    <button 
                        className={style.SidebarToggle} 
                        onClick={toggleSidebar}
                        aria-label="Toggle sidebar"
                        style={{
                            background: '#314991',
                            border: 'none',
                            borderRadius: '50%',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                            width: '44px',
                            height: '44px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.7rem',
                            cursor: 'pointer',
                            marginBottom: '18px',
                            transition: 'background 0.2s, box-shadow 0.2s'
                        }}
                        onMouseOver={e => {
                            e.currentTarget.style.background = '#223366';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.13)';
                        }}
                        onMouseOut={e => {
                            e.currentTarget.style.background = '#314991';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.10)';
                        }}
                    >
                        {/* Modern hamburger menu icon */}
                        <span style={{
                            display: 'block',
                            width: '24px',
                            height: '2.5px',
                            background: '#fff',
                            borderRadius: '2px',
                            margin: '4px 0',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.07)'
                        }}></span>
                        <span style={{
                            display: 'block',
                            width: '24px',
                            height: '2.5px',
                            background: '#fff',
                            borderRadius: '2px',
                            margin: '4px 0'
                        }}></span>
                        <span style={{
                            display: 'block',
                            width: '24px',
                            height: '2.5px',
                            background: '#fff',
                            borderRadius: '2px',
                            margin: '4px 0'
                        }}></span>
                    </button>
                    <nav 
                        className={style.Sidebar} 
                        style={{
                            display: sidebarOpen ? 'block' : 'none',
                            background: '#314991',
                            minWidth: '180px',
                            boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
                            padding: '20px 0',
                            borderRadius: '8px',
                            height: '100%',
                            transition: 'all 0.3s'
                        }}
                    >
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {[
                                { label: 'Doctors', path: '/Admin/doctors' },
                                { label: 'Patients', path: '/Admin/patients' },
                                { label: 'Appointments', path: '/Admin/appointments' },
                                { label: 'Reports', path: '/Admin/reports' },
                                { label: 'Departments', path: '/Admin/departments' },
                                { label: 'Billing', path: '/Admin/billing' },
                                { label: 'Inventory', path: '/Admin/inventory' },
                                { label: 'Settings', path: '/Admin/settings' },
                                { label: 'Staff', path: '/Admin/staff' }
                            ].map(item => (
                                <li
                                    key={item.path}
                                    onClick={() => handleMenuClick(item.path)}
                                    style={{
                                        padding: '12px 24px',
                                        cursor: 'pointer',
                                        borderRadius: '6px',
                                        marginBottom: '8px',
                                        transition: 'background 0.2s, color 0.2s',
                                        color: '#fff'
                                    }}
                                    onMouseOver={e => {
                                        e.currentTarget.style.background = '#223366';
                                        e.currentTarget.style.color = '#ffeb3b';
                                    }}
                                    onMouseOut={e => {
                                        e.currentTarget.style.background = 'transparent';
                                        e.currentTarget.style.color = '#fff';
                                    }}
                                >
                                    {item.label}
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                <main className={style.MainContent} style={{ flex: 1, background: '#f5f6fa' }}>
                    {/* Amount of rooms available */}
                    <br></br>
                    <div className={style.AdminGreeting}>
                        <center>
                            <h1 style={{
                                fontWeight: 'bold',
                            }}>
                                WELCOME, ADMIN
                            </h1>
                        </center>
                    </div>
                    <div style={{
                        marginTop: '32px',
                        marginBottom: '24px',
                        background: '#e3f2fd',
                        borderRadius: '8px',
                        padding: '18px 24px',
                        color: '#314991',
                        fontWeight: 600,
                        fontSize: '1.2rem',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                    }}>
                        Rooms Available: {roomsAvailable === null ? 'Loading...' : roomsAvailable}
                    </div>
                    {/* Main content for selected menu will go here */}
                    <section style={{ marginTop: '32px', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
                        <h2 style={{ marginBottom: '18px', color: '#314991' }}>Login History</h2>
                        {loading ? (
                            <div>Loading...</div>
                        ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
                            <thead>
                                <tr style={{ background: '#f0f4ff' }}>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>User</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Time</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>IP Address</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loginHistory.map(entry => (
                                    <tr key={entry.id}>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.user}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.time}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.ip}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0', color: entry.status === 'Success' ? 'green' : 'red' }}>{entry.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        )}
                    </section>
                    <section style={{ marginTop: '32px', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
                        <h2 style={{ marginBottom: '18px', color: '#314991' }}>Admission History</h2>
                        {loading ? (
                            <div>Loading...</div>
                        ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
                            <thead>
                                <tr style={{ background: '#f0f4ff' }}>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Patient</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Date</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Department</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {admissionHistory.map(entry => (
                                    <tr key={entry.id}>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.patient}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.date}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.department}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0', color: entry.status === 'Admitted' ? 'green' : 'gray' }}>{entry.status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        )}
                    </section>
                    <section style={{ marginTop: '32px', background: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
                        <h2 style={{ marginBottom: '18px', color: '#314991' }}>Expenditure History</h2>
                        {loading ? (
                            <div>Loading...</div>
                        ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
                            <thead>
                                <tr style={{ background: '#f0f4ff' }}>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Date</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Category</th>
                                    <th style={{ padding: '10px', borderBottom: '1px solid #e0e0e0', textAlign: 'left' }}>Amount ($)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {expenditureHistory.map(entry => (
                                    <tr key={entry.id}>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.date}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.category}</td>
                                        <td style={{ padding: '10px', borderBottom: '1px solid #f0f0f0' }}>{entry.amount.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        )}
                    </section>
                </main>
            </div>
        </div>
    )
}


