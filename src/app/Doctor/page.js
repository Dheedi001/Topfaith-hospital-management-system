'use client';
import style from './Doctor.module.css';
import Logo from './Logo.svg';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Doctor(){
    const [doctorName, setDoctorName] = useState("Dr. John Doe");
    const [doctorEmail, setDoctorEmail] = useState("john.doe@hospital.com");
    const [doctorPassword, setDoctorPassword] = useState("");
    const [settingsSaved, setSettingsSaved] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const router = useRouter();
    const [search, setSearch] = useState(""); // search state
    const [showRegisterStudent, setShowRegisterStudent] = useState(false);
    // Student registration fields
    const [studentFirstName, setStudentFirstName] = useState("");
    const [studentSureName, setStudentSureName] = useState(""); // renamed from MiddleName
    const [studentAge, setStudentAge] = useState("");
    const [studentRegNo, setStudentRegNo] = useState("");
    const [registerSuccess, setRegisterSuccess] = useState(false);
    const [registerError, setRegisterError] = useState("");

    const accentColor = "#1976d2";

    const sections = [
        "Dashboard", "Calendar", "Appointments", "Patients",
        "Messages", "Notifications", "Payment Info", "Settings", "Logout"
    ];
    const [selectedSection, setSelectedSection] = useState("Dashboard");

    // --- Replace mock data with state and fetch from API ---
    const [admissionData, setAdmissionData] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [messages, setMessages] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [payments, setPayments] = useState([]);

    // Fetch data from backend APIs
    useEffect(() => {
        // Admission history
        fetch('/api/doctor/admission-history')
            .then(res => res.json())
            .then(data => setAdmissionData(data))
            .catch(() => setAdmissionData([]));

        // Appointments
        fetch('/api/doctor/appointments')
            .then(res => res.json())
            .then(data => setAppointments(data))
            .catch(() => setAppointments([]));

        // Patients
        fetch('/api/doctor/patients')
            .then(res => res.json())
            .then(data => setPatients(data))
            .catch(() => setPatients([]));

        // Messages
        fetch('/api/doctor/messages')
            .then(res => res.json())
            .then(data => setMessages(data))
            .catch(() => setMessages([]));

        // Notifications
        fetch('/api/doctor/notifications')
            .then(res => res.json())
            .then(data => setNotifications(data))
            .catch(() => setNotifications([]));

        // Payments
        fetch('/api/doctor/payments')
            .then(res => res.json())
            .then(data => setPayments(data))
            .catch(() => setPayments([]));
    }, []);

    // Admission chart calculations
    const maxValue = admissionData.length > 0 ? Math.max(...admissionData.map(d => d.value)) : 1;
    const chartHeight = 320;
    const barWidth = 56;
    const barGap = 36;
    const chartLeftPad = 60;
    const chartTopPad = 30;

    const [hoveredBar, setHoveredBar] = useState(null);

    function handleSettingsSave() {
        // Simulate API call to save settings
        // In real app, POST to /api/doctor/settings
        setSettingsSaved(false);
        setTimeout(() => {
            setSettingsSaved(true);
            setDoctorPassword(""); // Clear password field after save
        }, 600);
    }

    async function handleRegisterStudent(e) {
        e.preventDefault();
        setRegisterSuccess(false);
        setRegisterError("");
        // Validate registration number: 9 digits, integer only
        if (!/^\d{9}$/.test(studentRegNo)) {
            setRegisterError("Registration number must be exactly 9 digits.");
            return;
        }
        // Validate age: positive integer
        if (!/^\d+$/.test(studentAge) || parseInt(studentAge) <= 0) {
            setRegisterError("Age must be a positive integer.");
            return;
        }
        try {
            const res = await fetch('/api/doctor/register-student', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName: studentFirstName,
                    sureName: studentSureName, // changed from middleName
                    age: parseInt(studentAge),
                    registrationNumber: studentRegNo
                })
            });
            if (!res.ok) throw new Error("Failed to register student");
            setRegisterSuccess(true);
            setStudentFirstName("");
            setStudentSureName(""); // changed from setStudentMiddleName
            setStudentAge("");
            setStudentRegNo("");
        } catch (err) {
            setRegisterError("Registration failed. Please try again.");
        }
    }

    // --- Filtered data based on search ---
    // For patients: search by name or registration number (case-insensitive)
    const filteredPatients = patients.filter(p =>
        (!search) ||
        (p.name && p.name.toLowerCase().includes(search.toLowerCase())) ||
        (p.registrationNumber && p.registrationNumber.toLowerCase().includes(search.toLowerCase()))
    );
    // For appointments: search by patient name or registration number
    const filteredAppointments = appointments.filter(appt =>
        (!search) ||
        (appt.patient && appt.patient.toLowerCase().includes(search.toLowerCase())) ||
        (appt.registrationNumber && appt.registrationNumber.toLowerCase().includes(search.toLowerCase()))
    );

    // --- Update renderSection to use fetched data ---
    function renderSection() {
        switch(selectedSection) {
            case "Dashboard":
                return (
                    <>
                        <h2 style={{
                            marginBottom: '32px',
                            fontWeight: 700,
                            fontSize: '2rem',
                            color: '#232946',
                            letterSpacing: '0.5px'
                        }}>
                            Welcome, <span style={{color: accentColor}}>{doctorName}</span>
                        </h2>
                        <div style={{
                            display: 'flex',
                            gap: '32px',
                            width: '100%'
                        }}>
                            {/* Appointment Option */}
                            <div style={{
                                background: '#fff',
                                borderRadius: '16px',
                                boxShadow: '0 4px 16px rgba(25,118,210,0.07)',
                                padding: '36px',
                                minWidth: '220px',
                                flex: 1,
                                textAlign: 'center',
                                border: `1.5px solid #e3eafc`,
                                transition: 'box-shadow 0.2s, border 0.2s',
                                cursor: 'pointer'
                            }}>
                                <div style={{ fontSize: '38px', marginBottom: '14px', color: accentColor }}>📅</div>
                                <div style={{ fontWeight: 600, fontSize: '19px', color: '#232946' }}>Appointments</div>
                                <div style={{ color: '#7b809a', marginTop: '10px', fontSize: '15px' }}>View and manage your appointments</div>
                            </div>
                            {/* Documents Option */}
                            <div style={{
                                background: '#fff',
                                borderRadius: '16px',
                                boxShadow: '0 4px 16px rgba(25,118,210,0.07)',
                                padding: '36px',
                                minWidth: '220px',
                                flex: 1,
                                textAlign: 'center',
                                border: `1.5px solid #e3eafc`,
                                transition: 'box-shadow 0.2s, border 0.2s',
                                cursor: 'pointer'
                            }}>
                                <div style={{ fontSize: '38px', marginBottom: '14px', color: accentColor }}>📄</div>
                                <div style={{ fontWeight: 600, fontSize: '19px', color: '#232946' }}>Documents</div>
                                <div style={{ color: '#7b809a', marginTop: '10px', fontSize: '15px' }}>Access your documents</div>
                            </div>
                            {/* Medical Record Option */}
                            <div style={{
                                background: '#fff',
                                borderRadius: '16px',
                                boxShadow: '0 4px 16px rgba(25,118,210,0.07)',
                                padding: '36px',
                                minWidth: '220px',
                                flex: 1,
                                textAlign: 'center',
                                border: `1.5px solid #e3eafc`,
                                transition: 'box-shadow 0.2s, border 0.2s',
                                cursor: 'pointer'
                            }}>
                                <div style={{ fontSize: '38px', marginBottom: '14px', color: accentColor }}>🩺</div>
                                <div style={{ fontWeight: 600, fontSize: '19px', color: '#232946' }}>Medical Record</div>
                                <div style={{ color: '#7b809a', marginTop: '10px', fontSize: '15px' }}>Review patient medical records</div>
                            </div>
                            {/* Register Student Option */}
                            <div
                                style={{
                                    background: '#fff',
                                    borderRadius: '16px',
                                    boxShadow: '0 4px 16px rgba(25,118,210,0.07)',
                                    padding: '36px',
                                    minWidth: '220px',
                                    flex: 1,
                                    textAlign: 'center',
                                    border: `1.5px solid #e3eafc`,
                                    transition: 'box-shadow 0.2s, border 0.2s',
                                    cursor: 'pointer'
                                }}
                                onClick={() => setShowRegisterStudent(true)}
                            >
                                <div style={{ fontSize: '38px', marginBottom: '14px', color: accentColor }}>🎓</div>
                                <div style={{ fontWeight: 600, fontSize: '19px', color: '#232946' }}>Register Student</div>
                                <div style={{ color: '#7b809a', marginTop: '10px', fontSize: '15px' }}>Add new student records</div>
                            </div>
                        </div>
                        {/* Statistics Graph: Admission History */}
                        <div style={{
                            marginTop: '48px',
                            width: '100%',
                            background: '#fff',
                            borderRadius: '16px',
                            boxShadow: '0 4px 24px rgba(25,118,210,0.10)',
                            padding: '40px',
                            border: '1.5px solid #e3eafc'
                        }}>
                            <h3 style={{
                                marginBottom: '24px',
                                fontWeight: 700,
                                fontSize: '1.5rem',
                                color: '#232946'
                            }}>
                                Admission History (Last 6 Months)
                            </h3>
                            <div style={{
                                width: '100%',
                                overflowX: 'auto',
                                paddingBottom: '12px'
                            }}>
                                <svg
                                    width={chartLeftPad + (barWidth + barGap) * admissionData.length}
                                    height={chartHeight + chartTopPad + 30}
                                    style={{ display: 'block', margin: '0 auto', background: 'linear-gradient(180deg, #f7fafd 80%, #e3eafc 100%)', borderRadius: '12px' }}
                                >
                                    {/* Y-axis grid lines and labels */}
                                    {[0.25, 0.5, 0.75, 1].map((frac, i) => {
                                        const y = chartTopPad + chartHeight * frac;
                                        const label = Math.round(maxValue * (1 - frac));
                                        return (
                                            <g key={i}>
                                                <line
                                                    x1={chartLeftPad - 10}
                                                    x2={chartLeftPad + (barWidth + barGap) * admissionData.length - barGap + 10}
                                                    y1={y}
                                                    y2={y}
                                                    stroke="#e3eafc"
                                                    strokeDasharray="4"
                                                />
                                                <text x={chartLeftPad - 24} y={y + 5} fontSize="14" fill="#7b809a" textAnchor="end">{label}</text>
                                            </g>
                                        );
                                    })}
                                    {/* X-axis */}
                                    <line
                                        x1={chartLeftPad - 10}
                                        x2={chartLeftPad + (barWidth + barGap) * admissionData.length - barGap + 10}
                                        y1={chartTopPad + chartHeight}
                                        y2={chartTopPad + chartHeight}
                                        stroke="#b0b8d1"
                                        strokeWidth="2"
                                    />
                                    {/* Bars */}
                                    {admissionData.map((d, idx) => {
                                        const barHeight = (d.value / maxValue) * chartHeight;
                                        const x = chartLeftPad + idx * (barWidth + barGap);
                                        const y = chartTopPad + chartHeight - barHeight;
                                        const isHovered = hoveredBar === idx;
                                        return (
                                            <g key={d.month}>
                                                <rect
                                                    x={x}
                                                    y={isHovered ? y - 16 : y}
                                                    width={barWidth}
                                                    height={isHovered ? barHeight + 16 : barHeight}
                                                    fill={isHovered ? "#1565c0" : (idx % 2 === 0 ? "#1976d2" : "#90caf9")}
                                                    rx="10"
                                                    style={{
                                                        transition: 'all 0.3s cubic-bezier(.4,2,.6,1)'
                                                    }}
                                                    onMouseEnter={() => setHoveredBar(idx)}
                                                    onMouseLeave={() => setHoveredBar(null)}
                                                />
                                                {/* Value label on hover */}
                                                {isHovered && (
                                                    <text
                                                        x={x + barWidth / 2}
                                                        y={y - 24}
                                                        fontSize="16"
                                                        fill="#232946"
                                                        fontWeight="bold"
                                                        textAnchor="middle"
                                                        style={{ pointerEvents: 'none', filter: 'drop-shadow(0 2px 6px #e3eafc)' }}
                                                    >
                                                        {d.value}
                                                    </text>
                                                )}
                                                {/* Month label */}
                                                <text
                                                    x={x + barWidth / 2}
                                                    y={chartTopPad + chartHeight + 24}
                                                    fontSize="15"
                                                    fill="#232946"
                                                    textAnchor="middle"
                                                    fontWeight={isHovered ? 700 : 500}
                                                    style={{
                                                        transition: 'font-weight 0.2s'
                                                    }}
                                                >
                                                    {d.month}
                                                </text>
                                            </g>
                                        );
                                    })}
                                </svg>
                            </div>
                        </div>
                        {/* Register Student Modal/Form */}
                        {showRegisterStudent && (
                            <div style={{
                                position: 'fixed',
                                top: 0, left: 0, right: 0, bottom: 0,
                                background: 'rgba(35,41,70,0.18)',
                                zIndex: 200,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <div style={{
                                    background: '#fff',
                                    borderRadius: 12,
                                    padding: 32,
                                    minWidth: 340,
                                    boxShadow: '0 8px 32px rgba(25,118,210,0.13)',
                                    border: '1.5px solid #e3eafc',
                                    position: 'relative'
                                }}>
                                    <button
                                        onClick={() => { setShowRegisterStudent(false); setRegisterSuccess(false); setRegisterError(""); }}
                                        style={{
                                            position: 'absolute',
                                            top: 12,
                                            right: 12,
                                            background: 'none',
                                            border: 'none',
                                            fontSize: 22,
                                            color: '#7b809a',
                                            cursor: 'pointer'
                                        }}
                                        aria-label="Close"
                                    >×</button>
                                    <h3 style={{color: accentColor, marginBottom: 18}}>Register Student</h3>
                                    <form onSubmit={handleRegisterStudent}>
                                        <div style={{marginBottom: 14}}>
                                            <label style={{fontWeight: 500, color: '#232946'}}>First Name</label><br/>
                                            <input
                                                type="text"
                                                value={studentFirstName}
                                                onChange={e => setStudentFirstName(e.target.value)}
                                                required
                                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                            />
                                        </div>
                                        <div style={{marginBottom: 14}}>
                                            <label style={{fontWeight: 500, color: '#232946'}}>Sure Name</label><br/>
                                            <input
                                                type="text"
                                                value={studentSureName}
                                                onChange={e => setStudentSureName(e.target.value)}
                                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                            />
                                        </div>
                                        <div style={{marginBottom: 14}}>
                                            <label style={{fontWeight: 500, color: '#232946'}}>Age</label><br/>
                                            <input
                                                type="number"
                                                min="1"
                                                value={studentAge}
                                                onChange={e => setStudentAge(e.target.value.replace(/\D/,''))}
                                                required
                                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                            />
                                        </div>
                                        <div style={{marginBottom: 14}}>
                                            <label style={{fontWeight: 500, color: '#232946'}}>Registration Number (9 digits)</label><br/>
                                            <input
                                                type="text"
                                                maxLength={9}
                                                value={studentRegNo}
                                                onChange={e => setStudentRegNo(e.target.value.replace(/\D/,''))}
                                                required
                                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                                pattern="\d{9}"
                                                inputMode="numeric"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            style={{
                                                background: accentColor,
                                                color: '#fff',
                                                border: 'none',
                                                borderRadius: 6,
                                                padding: '10px 22px',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >Register</button>
                                        {registerSuccess && (
                                            <div style={{marginTop: 14, color: '#388e3c', fontWeight: 500, fontSize: '15px'}}>
                                                Student registered successfully!
                                            </div>
                                        )}
                                        {registerError && (
                                            <div style={{marginTop: 14, color: '#d32f2f', fontWeight: 500, fontSize: '15px'}}>
                                                {registerError}
                                            </div>
                                        )}
                                    </form>
                                </div>
                            </div>
                        )}
                    </>
                );
            case "Calendar":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Calendar</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <ul style={{color: '#232946', fontSize: '16px', margin: 0, paddingLeft: 18}}>
                                <li>Upcoming: <b>Patient Review</b> - 10:00 AM, 12th June</li>
                                <li>Consultation: <b>Jane Smith</b> - 2:00 PM, 13th June</li>
                                <li>Team Meeting - 4:00 PM, 14th June</li>
                            </ul>
                        </div>
                    </div>
                );
            case "Appointments":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Appointments</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '15px'}}>
                                <thead>
                                    <tr style={{background: '#f4f6fb'}}>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Patient</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Date</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Time</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredAppointments.map((appt, idx) => (
                                        <tr key={idx}>
                                            <td style={{padding: '8px'}}>
                                                {appt.patient}
                                                {appt.registrationNumber && (
                                                    <span style={{color: '#7b809a', fontSize: '13px', marginLeft: 6}}>
                                                        ({appt.registrationNumber})
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{padding: '8px'}}>{appt.date}</td>
                                            <td style={{padding: '8px'}}>{appt.time}</td>
                                            <td style={{padding: '8px', color: appt.status === 'Confirmed' ? '#388e3c' : appt.status === 'Pending' ? '#fbc02d' : '#d32f2f'}}>{appt.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case "Patients":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Patients</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <ul style={{color: '#232946', fontSize: '16px', margin: 0, paddingLeft: 18}}>
                                {filteredPatients.map((p, idx) => (
                                    <li key={idx}>
                                        <b>{p.name}</b>
                                        {p.registrationNumber && (
                                            <span style={{color: '#7b809a', fontSize: '13px', marginLeft: 6}}>
                                                ({p.registrationNumber})
                                            </span>
                                        )}
                                        {" - "}{p.condition}, Age: {p.age}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            case "Messages":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Messages</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            {messages.map((msg, idx) => (
                                <div key={idx} style={{marginBottom: 16}}>
                                    <b>{msg.sender}:</b> "{msg.text}"<br/>
                                    <span style={{color: '#7b809a', fontSize: '13px'}}>{msg.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case "Notifications":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Notifications</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <ul style={{color: '#232946', fontSize: '16px', margin: 0, paddingLeft: 18}}>
                                {notifications.map((n, idx) => (
                                    <li key={idx}>{n.text}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            case "Payment Info":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Payment Info</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '15px'}}>
                                <thead>
                                    <tr style={{background: '#f4f6fb'}}>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Date</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Description</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Amount</th>
                                        <th style={{padding: '8px', borderBottom: '1px solid #e3eafc'}}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map((pay, idx) => (
                                        <tr key={idx}>
                                            <td style={{padding: '8px'}}>{pay.date}</td>
                                            <td style={{padding: '8px'}}>{pay.description}</td>
                                            <td style={{padding: '8px'}}>{pay.amount}</td>
                                            <td style={{padding: '8px', color: pay.status === 'Paid' ? '#388e3c' : '#fbc02d'}}>{pay.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );
            case "Settings":
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Settings</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <form style={{maxWidth: 400}} onSubmit={e => { e.preventDefault(); handleSettingsSave(); }}>
                                <div style={{marginBottom: 18}}>
                                    <label style={{fontWeight: 500, color: '#232946'}}>Name</label><br/>
                                    <input
                                        type="text"
                                        value={doctorName}
                                        onChange={e => { setDoctorName(e.target.value); setSettingsSaved(false); }}
                                        style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                    />
                                </div>
                                <div style={{marginBottom: 18}}>
                                    <label style={{fontWeight: 500, color: '#232946'}}>Email</label><br/>
                                    <input
                                        type="email"
                                        value={doctorEmail}
                                        onChange={e => { setDoctorEmail(e.target.value); setSettingsSaved(false); }}
                                        style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                    />
                                </div>
                                <div style={{marginBottom: 18}}>
                                    <label style={{fontWeight: 500, color: '#232946'}}>Change Password</label><br/>
                                    <input
                                        type="password"
                                        placeholder="New Password"
                                        value={doctorPassword}
                                        onChange={e => { setDoctorPassword(e.target.value); setSettingsSaved(false); }}
                                        style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    style={{
                                        background: accentColor,
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: 6,
                                        padding: '10px 22px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >Save Changes</button>
                                {settingsSaved && (
                                    <div style={{marginTop: 16, color: '#388e3c', fontWeight: 500, fontSize: '15px'}}>
                                        Changes saved successfully!
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                );
            case "Logout":
  
                setTimeout(() => {
                    router.push('/');
                }, 100); // slight delay to allow UI feedback
                return (
                    <div style={{width: '100%'}}>
                        <h2 style={{color: accentColor, marginBottom: 24}}>Logout</h2>
                        <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                            <p style={{color: '#7b809a'}}>Logging out...</p>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    }

    return(
        <div className={style.Doctor} style={{
            display: 'flex',
            minHeight: '100vh',
            fontFamily: "'Segoe UI', 'Roboto', 'Arial', sans-serif",
            background: 'linear-gradient(120deg, #f4f6fb 0%, #e9eef6 100%)'
        }}>
            {/* Sidebar */}
            <aside
                className={style.sidebar}
                style={{
                    width: sidebarOpen ? '220px' : '0',
                    minHeight: '100vh',
                    position: 'fixed', // changed from 'relative'
                    left: 0,
                    top: 0,
                    transition: 'transform 0.3s ease, width 0.3s ease',
                    transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
                    zIndex: 100,
                    overflow: 'hidden',
                    background: '#232946',
                    color: '#fff',
                    boxShadow: sidebarOpen ? '2px 0 12px rgba(35,41,70,0.07)' : 'none'
                }}
            >
                <nav>
                    <div className={style.OfficialLogo} style={{
                        padding: '32px 0 16px 0',
                        borderBottom: '1px solid #2e335a'
                    }}>
                    <center style={{fontWeight: 600, fontSize: '16px', color: accentColor, letterSpacing: '0.5px'}}>
                        <img src={Logo.src} className={style.Logo} style={{padding: '20px', marginBottom: '8px'}} alt="Logo"/>
                        <br/>

                            Welcome, Doctor
                        </center>
                    </div>
                    <ul style={{ listStyle: 'none', padding: '24px 0 0 0', margin: 0 }}>
                        {sections.map((item, idx) => (
                            <li
                                key={item}
                                className={style.sidebarItem}
                                style={{
                                    padding: '12px 32px',
                                    cursor: 'pointer',
                                    fontWeight: 500,
                                    fontSize: '15px',
                                    borderLeft: selectedSection === item ? `4px solid ${accentColor}` : '4px solid transparent',
                                    background: selectedSection === item ? 'rgba(25,118,210,0.08)' : 'none',
                                    color: selectedSection === item ? accentColor : '#fff',
                                    transition: 'background 0.2s, color 0.2s, border-left 0.2s'
                                }}
                                onClick={() => setSelectedSection(item)}
                                onMouseOver={e => {
                                    e.currentTarget.style.background = 'rgba(25,118,210,0.13)';
                                    e.currentTarget.style.color = accentColor;
                                }}
                                onMouseOut={e => {
                                    e.currentTarget.style.background = selectedSection === item ? 'rgba(25,118,210,0.08)' : 'none';
                                    e.currentTarget.style.color = selectedSection === item ? accentColor : '#fff';
                                }}
                            >
                                {item}
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>
            <main style={{
                flex: 1,
                minHeight: '100vh',
                position: 'relative',
                marginLeft: sidebarOpen ? '220px' : '0', // changed for fixed sidebar
                transition: 'margin-left 0.3s ease',
                background: 'transparent'
            }}>
                {/* Top bar */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 40px 12px 40px',
                    background: '#fff',
                    borderBottom: '1px solid #e0e0e0',
                    position: 'fixed', // changed from 'relative'
                    top: 0,
                    left: sidebarOpen ? '220px' : '0', // align with sidebar
                    width: sidebarOpen ? 'calc(100% - 220px)' : '100%',
                    boxShadow: '0 2px 8px rgba(35,41,70,0.03)',
                    zIndex: 101,
                    transition: 'left 0.3s, width 0.3s'
                }}>
                    {/* Sidebar toggle button */}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{
                            position: 'absolute',
                            left: 0,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: '#fff',
                            border: `1.5px solid ${accentColor}`,
                            color: accentColor,
                            borderRadius: '50%',
                            width: '38px',
                            height: '38px',
                            cursor: 'pointer',
                            boxShadow: '0 1px 4px rgba(25,118,210,0.07)',
                            zIndex: 3,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px'
                        }}
                        aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
                    >
                        {sidebarOpen ? <span>←</span> : <span>☰</span>}
                    </button>
                    <div style={{display: 'flex', alignItems: 'center', gap: '18px', width: '100%', justifyContent: 'flex-end'}}>
                        <input
                            type="text"
                            placeholder="Search by name or registration number..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            style={{
                                marginRight: '8px',
                                padding: '7px 14px',
                                borderRadius: '6px',
                                border: '1px solid #d1d5db',
                                fontSize: '15px',
                                background: '#f7f9fc',
                                outline: 'none',
                                transition: 'border 0.2s'
                            }}
                        />
                        <span style={{
                            marginRight: '8px',
                            cursor: 'pointer',
                            fontSize: '22px',
                            color: accentColor
                        }} title="Notifications">
                            🔔
                        </span>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <span style={{
                                fontWeight: 600,
                                fontSize: '16px',
                                color: '#232946'
                            }}>{doctorName}</span>
                            <div style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: accentColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#fff',
                                fontWeight: 700,
                                fontSize: '18px',
                                boxShadow: '0 1px 4px rgba(25,118,210,0.10)'
                            }}>
                                JD
                            </div>
                        </div>
                    </div>
                </div>
                {/* Main content */}
                <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '48px 48px',
                    marginTop: '82px', 
                }}>
                    {renderSection()}
                </div>
            </main>
        </div>
    )
}