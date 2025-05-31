'use client';
import style from './Doctor.module.css';
import Logo from './Logo.svg';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Doctor() {
    // --- State ---
    const [doctorName, setDoctorName] = useState("Dr. John Doe");
    const [doctorEmail, setDoctorEmail] = useState("john.doe@hospital.com");
    const [doctorPassword, setDoctorPassword] = useState("");
    const [settingsSaved, setSettingsSaved] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [showRegisterStudent, setShowRegisterStudent] = useState(false);
    const [studentFirstName, setStudentFirstName] = useState("");
    const [studentSureName, setStudentSureName] = useState("");
    const [studentAge, setStudentAge] = useState("");
    const [studentRegNo, setStudentRegNo] = useState("");
    const [registerSuccess, setRegisterSuccess] = useState(false);
    const [registerError, setRegisterError] = useState("");

    // --- State for Create Appointment Modal ---
    const [createApptPatientName, setCreateApptPatientName] = useState("");
    const [createApptDate, setCreateApptDate] = useState("");
    const [createApptTime, setCreateApptTime] = useState("");
    const [createApptStatus, setCreateApptStatus] = useState("Pending");
    const [createApptMsg, setCreateApptMsg] = useState("");

    // --- State for Send Message ---
    const [sendMsgTo, setSendMsgTo] = useState("");
    const [sendMsgText, setSendMsgText] = useState("");
    const [sendMsgMsg, setSendMsgMsg] = useState("");

    // Accent color for theme
    const accentColor = "#1976d2";
    const sections = [
        "Dashboard", "Calendar", "Appointments", "Patients",
        "Messages", "Notifications", "Payment Info", "Settings", "Logout"
    ];
    const [selectedSection, setSelectedSection] = useState("Dashboard");

    // --- Data ---
    const [admissionData, setAdmissionData] = useState([
        { month: "Jan", value: 18 },
        { month: "Feb", value: 22 },
        { month: "Mar", value: 15 },
        { month: "Apr", value: 27 },
        { month: "May", value: 30 },
        { month: "Jun", value: 24 }
    ]);
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [messages, setMessages] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [payments, setPayments] = useState([]);
    const [showProfile, setShowProfile] = useState(false);
    const [showCreateAppointment, setShowCreateAppointment] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // --- Fetch Data ---
    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/doctor/admission-history').then(res => res.json()).catch(() => []),
            fetch('/api/doctor/appointments').then(res => res.json()).catch(() => []),
            fetch('/api/doctor/patients').then(res => res.json()).catch(() => []),
            fetch('/api/doctor/messages').then(res => res.json()).catch(() => []),
            fetch('/api/doctor/notifications').then(res => res.json()).catch(() => []),
            fetch('/api/doctor/payments').then(res => res.json()).catch(() => [])
        ]).then(([admissions, appts, pats, msgs, notifs, pays]) => {
            if (Array.isArray(admissions) && admissions.length > 0) setAdmissionData(admissions);

            // --- Add at least 100 mock entries if empty ---
            function padArray(arr, count, generator) {
                if (arr.length >= count) return arr;
                const padded = [...arr];
                for (let i = arr.length; i < count; ++i) padded.push(generator(i));
                return padded;
            }

            setAppointments(padArray(appts, 100, i => ({
                patient: `Patient ${i+1}`,
                registrationNumber: (100000000 + i).toString(),
                date: new Date(Date.now() + (i%30)*86400000).toLocaleDateString(),
                time: `${(8 + (i%10))}:00`,
                status: i%3 === 0 ? "Confirmed" : (i%3 === 1 ? "Pending" : "Cancelled")
            })));

            setPatients(padArray(pats, 100, i => ({
                name: `Patient ${i+1}`,
                registrationNumber: (100000000 + i).toString(),
                condition: ["Flu", "Checkup", "Allergy", "Injury", "Covid-19"][i%5],
                age: 18 + (i%40)
            })));

            setMessages(padArray(msgs, 100, i => ({
                sender: `Sender ${i+1}`,
                text: `This is message #${i+1}`,
                time: `${(8 + (i%10))}:00 ${(i%2===0) ? "AM" : "PM"}`
            })));

            setNotifications(padArray(notifs, 100, i => ({
                text: `Notification #${i+1}`,
                read: i%4 !== 0
            })));

            setPayments(padArray(pays, 100, i => ({
                date: new Date(Date.now() - (i%30)*86400000).toLocaleDateString(),
                description: `Payment for service #${i+1}`,
                amount: (100 + (i%20)*5) + "$",
                status: i%2 === 0 ? "Paid" : "Pending"
            })));

            setLoading(false);
        }).catch(() => {
            setError("Failed to load data.");
            setLoading(false);
        });
    }, []);

    // --- Bar Chart ---
    const maxValue = admissionData.length > 0 ? Math.max(...admissionData.map(d => d.value)) : 1;
    const chartHeight = 320; // was 220
    const barWidth = 48;     // was 36
    const barGap = 32;       // was 24
    const chartLeftPad = 70; // was 50
    const chartTopPad = 40;  // was 30
    const [hoveredBar, setHoveredBar] = useState(null);

    // --- Settings Save ---
    function handleSettingsSave() {
        setSettingsSaved(false);
        setTimeout(() => {
            setSettingsSaved(true);
            setDoctorPassword("");
        }, 600);
    }

    // --- Register Student ---
    async function handleRegisterStudent(e) {
        e.preventDefault();
        setRegisterSuccess(false);
        setRegisterError("");
        if (!/^\d{9}$/.test(studentRegNo)) {
            setRegisterError("Registration number must be exactly 9 digits.");
            return;
        }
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
                    sureName: studentSureName,
                    age: parseInt(studentAge),
                    registrationNumber: studentRegNo
                })
            });
            if (!res.ok) throw new Error("Failed to register student");
            setRegisterSuccess(true);
            setStudentFirstName("");
            setStudentSureName("");
            setStudentAge("");
            setStudentRegNo("");
        } catch (err) {
            setRegisterError("Registration failed. Please try again.");
        }
    }

    // --- Filtered Data ---
    const filteredPatients = patients.filter(p =>
        (!search) ||
        (p.name && p.name.toLowerCase().includes(search.toLowerCase())) ||
        (p.registrationNumber && p.registrationNumber.toLowerCase().includes(search.toLowerCase()))
    );
    const filteredAppointments = appointments.filter(appt =>
        (!search) ||
        (appt.patient && appt.patient.toLowerCase().includes(search.toLowerCase())) ||
        (appt.registrationNumber && appt.registrationNumber.toLowerCase().includes(search.toLowerCase()))
    );

    // --- New: Doctor Profile Section ---
    function renderProfile() {
        return (
            <div style={{width: '100%'}}>
                <h2 style={{color: accentColor, marginBottom: 24}}>Doctor Profile</h2>
                <div style={{background: '#fff', borderRadius: 12, padding: 32, minHeight: 200, border: '1.5px solid #e3eafc'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                        <div style={{
                            width: 80, height: 80, borderRadius: '50%',
                            background: accentColor, color: '#fff', fontSize: 36,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700
                        }}>
                            {doctorName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
                        </div>
                        <div>
                            <div style={{fontWeight: 700, fontSize: 22}}>{doctorName}</div>
                            <div style={{color: '#7b809a', fontSize: 16}}>{doctorEmail}</div>
                            <div style={{marginTop: 10}}>
                                <button
                                    style={{
                                        background: accentColor, color: '#fff', border: 'none',
                                        borderRadius: 6, padding: '8px 18px', fontWeight: 600, cursor: 'pointer'
                                    }}
                                    onClick={() => setShowProfile(false)}
                            >Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- New: Create Appointment Modal ---
    function renderCreateAppointment() {
        async function handleCreate(e) {
            e.preventDefault();
            setCreateApptMsg("");
            try {
                const res = await fetch('/api/doctor/create-appointment', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        patient: createApptPatientName,
                        date: createApptDate,
                        time: createApptTime,
                        status: createApptStatus
                    })
                });
                if (!res.ok) throw new Error();
                setCreateApptMsg("Appointment created!");
                setCreateApptPatientName(""); setCreateApptDate(""); setCreateApptTime(""); setCreateApptStatus("Pending");
            } catch {
                setCreateApptMsg("Failed to create appointment.");
            }
        }
        return (
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(35,41,70,0.18)', zIndex: 200, display: 'flex',
                alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    background: '#fff', borderRadius: 12, padding: 32, minWidth: 340,
                    boxShadow: '0 8px 32px rgba(25,118,210,0.13)', border: '1.5px solid #e3eafc', position: 'relative'
                }}>
                    <button onClick={() => setShowCreateAppointment(false)}
                        style={{
                            position: 'absolute', top: 12, right: 12, background: 'none',
                            border: 'none', fontSize: 22, color: '#7b809a', cursor: 'pointer'
                        }}
                        aria-label="Close"
                    >×</button>
                    <h3 style={{color: accentColor, marginBottom: 18}}>Create Appointment</h3>
                    <form onSubmit={handleCreate}>
                        <div style={{marginBottom: 14}}>
                            <label style={{fontWeight: 500, color: '#232946'}}>Patient Name</label><br/>
                            <input type="text" value={createApptPatientName} onChange={e => setCreateApptPatientName(e.target.value)} required
                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}} />
                        </div>
                        <div style={{marginBottom: 14}}>
                            <label style={{fontWeight: 500, color: '#232946'}}>Date</label><br/>
                            <input type="date" value={createApptDate} onChange={e => setCreateApptDate(e.target.value)} required
                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}} />
                        </div>
                        <div style={{marginBottom: 14}}>
                            <label style={{fontWeight: 500, color: '#232946'}}>Time</label><br/>
                            <input type="time" value={createApptTime} onChange={e => setCreateApptTime(e.target.value)} required
                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}} />
                        </div>
                        <div style={{marginBottom: 14}}>
                            <label style={{fontWeight: 500, color: '#232946'}}>Status</label><br/>
                            <select value={createApptStatus} onChange={e => setCreateApptStatus(e.target.value)}
                                style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginTop: 4}}>
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                            </select>
                        </div>
                        <button type="submit"
                            style={{
                                background: accentColor, color: '#fff', border: 'none',
                                borderRadius: 6, padding: '10px 22px', fontWeight: 600, cursor: 'pointer'
                            }}
                        >Create</button>
                        {createApptMsg && (
                            <div style={{marginTop: 14, color: createApptMsg.includes("created") ? '#388e3c' : '#d32f2f', fontWeight: 500, fontSize: '15px'}}>
                                {createApptMsg}
                            </div>
                        )}
                    </form>
                </div>
            </div>
        );
    }

    // --- New: Patient Details Modal ---
    function renderPatientModal() {
        if (!selectedPatient) return null;
        return (
            <div style={{
                position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(35,41,70,0.18)', zIndex: 200, display: 'flex',
                alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    background: '#fff', borderRadius: 12, padding: 32, minWidth: 340,
                    boxShadow: '0 8px 32px rgba(25,118,210,0.13)', border: '1.5px solid #e3eafc', position: 'relative'
                }}>
                    <button onClick={() => setSelectedPatient(null)}
                        style={{
                            position: 'absolute', top: 12, right: 12, background: 'none',
                            border: 'none', fontSize: 22, color: '#7b809a', cursor: 'pointer'
                        }}
                        aria-label="Close"
                    >×</button>
                    <h3 style={{color: accentColor, marginBottom: 18}}>Patient Details</h3>
                    <div><b>Name:</b> {selectedPatient.name}</div>
                    <div><b>Registration No:</b> {selectedPatient.registrationNumber}</div>
                    <div><b>Condition:</b> {selectedPatient.condition}</div>
                    <div><b>Age:</b> {selectedPatient.age}</div>
                    {/* Add more details as needed */}
                </div>
            </div>
        );
    }

    // --- New: Message Sending Section ---
    function renderSendMessage() {
        async function handleSend(e) {
            e.preventDefault();
            setSendMsgMsg("");
            try {
                const res = await fetch('/api/doctor/send-message', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ to: sendMsgTo, text: sendMsgText })
                });
                if (!res.ok) throw new Error();
                setSendMsgMsg("Message sent!");
                setSendMsgTo(""); setSendMsgText("");
            } catch {
                setSendMsgMsg("Failed to send message.");
            }
        }
        return (
            <div style={{background: '#fff', borderRadius: 12, padding: 32, marginBottom: 24, border: '1.5px solid #e3eafc'}}>
                <h3 style={{color: accentColor, marginBottom: 18}}>Send Message</h3>
                <form onSubmit={handleSend}>
                    <input type="text" placeholder="To (name or reg. no.)" value={sendMsgTo} onChange={e => setSendMsgTo(e.target.value)} required
                        style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginBottom: 10}} />
                    <textarea placeholder="Message" value={sendMsgText} onChange={e => setSendMsgText(e.target.value)} required
                        style={{width: '100%', padding: 8, borderRadius: 6, border: '1px solid #e3eafc', marginBottom: 10}} />
                    <button type="submit"
                        style={{
                            background: accentColor, color: '#fff', border: 'none',
                            borderRadius: 6, padding: '8px 18px', fontWeight: 600, cursor: 'pointer'
                        }}
                    >Send</button>
                    {sendMsgMsg && (
                        <div style={{marginTop: 10, color: sendMsgMsg.includes("sent") ? '#388e3c' : '#d32f2f', fontWeight: 500, fontSize: '15px'}}>
                            {sendMsgMsg}
                        </div>
                    )}
                </form>
            </div>
        );
    }

    // --- Enhance Notifications Icon with Count ---
    const unreadCount = notifications.filter(n => !n.read).length;

    // --- Render Section ---
    function renderSection() {
        if (showProfile) return renderProfile();
        switch(selectedSection) {
            case "Dashboard":
                return (
                    <div style={{width: '100%'}}>
                        {/* KPIs */}
                        <div style={{
                            display: 'flex',
                            gap: '24px',
                            marginBottom: '32px',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{
                                flex: 1, minWidth: 180, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #e3eafc', padding: 24, textAlign: 'center', border: `1.5px solid #e3eafc`
                            }}>
                                <div style={{ fontSize: 32, color: accentColor }}>👥</div>
                                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 8 }}>Total Patients</div>
                                <div style={{ color: '#232946', fontSize: 22, fontWeight: 700, marginTop: 6 }}>{patients.length || 128}</div>
                            </div>
                            <div style={{
                                flex: 1, minWidth: 180, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #e3eafc', padding: 24, textAlign: 'center', border: `1.5px solid #e3eafc`
                            }}>
                                <div style={{ fontSize: 32, color: accentColor }}>📅</div>
                                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 8 }}>Today's Appointments</div>
                                <div style={{ color: '#232946', fontSize: 22, fontWeight: 700, marginTop: 6 }}>
                                    {appointments.filter(a => a.date === (new Date()).toLocaleDateString()).length || 5}
                                </div>
                            </div>
                            <div style={{
                                flex: 1, minWidth: 180, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #e3eafc', padding: 24, textAlign: 'center', border: `1.5px solid #e3eafc`
                            }}>
                                <div style={{ fontSize: 32, color: accentColor }}>💬</div>
                                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 8 }}>New Messages</div>
                                <div style={{ color: '#232946', fontSize: 22, fontWeight: 700, marginTop: 6 }}>{messages.length || 3}</div>
                            </div>
                            <div style={{
                                flex: 1, minWidth: 180, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px #e3eafc', padding: 24, textAlign: 'center', border: `1.5px solid #e3eafc`
                            }}
                                onClick={() => setShowRegisterStudent(true)}
                            >
                                <div style={{ fontSize: 32, color: accentColor }}>🎓</div>
                                <div style={{ fontWeight: 600, fontSize: 17, marginTop: 8 }}>Register Student</div>
                                <div style={{ color: '#7b809a', fontSize: 14 }}>Add new student</div>
                            </div>
                        </div>
                        {/* Quick Actions */}
                        <div style={{
                            display: 'flex',
                            gap: '24px',
                            marginBottom: '32px',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{
                                flex: 1,
                                minWidth: 220,
                                background: '#e3eafc',
                                borderRadius: 12,
                                padding: 24,
                                border: `1.5px solid #d1e3fa`,
                                boxShadow: '0 2px 8px #e3eafc',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start'
                            }}>
                                <div style={{fontWeight: 700, fontSize: 16, color: accentColor, marginBottom: 10}}>Quick Actions</div>
                                <button
                                    style={{
                                        background: accentColor,
                                        color: '#fff',
                                        border: 'none',
                                        borderRadius: 6,
                                        padding: '8px 18px',
                                        fontWeight: 600,
                                        marginBottom: 10,
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => setShowRegisterStudent(true)}
                                >Register New Student</button>
                                <button
                                    style={{
                                        background: '#fff',
                                        color: accentColor,
                                        border: `1.5px solid ${accentColor}`,
                                        borderRadius: 6,
                                        padding: '8px 18px',
                                        fontWeight: 600,
                                        marginBottom: 10,
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => setSelectedSection("Appointments")}
                                >View Appointments</button>
                                <button
                                    style={{
                                        background: '#fff',
                                        color: accentColor,
                                        border: `1.5px solid ${accentColor}`,
                                        borderRadius: 6,
                                        padding: '8px 18px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => setSelectedSection("Patients")}
                                >View Patients</button>
                            </div>
                            {/* Recent Activities */}
                            <div style={{
                                flex: 2,
                                minWidth: 320,
                                background: '#fff',
                                borderRadius: 12,
                                padding: 24,
                                border: `1.5px solid #e3eafc`,
                                boxShadow: '0 2px 8px #e3eafc'
                            }}>
                                <div style={{fontWeight: 700, fontSize: 16, color: accentColor, marginBottom: 10}}>Recent Activities</div>
                                <ul style={{color: '#232946', fontSize: '15px', margin: 0, paddingLeft: 18}}>
                                    { [
                                        ...(appointments.length ? appointments.slice(0,2).map(a => ({
                                            type: 'Appointment',
                                            text: `Appointment with ${a.patient} on ${a.date} at ${a.time}`
                                        })) : [
                                            {type: 'Appointment', text: 'Appointment with Jane Smith on 12/06/2024 at 10:00 AM'}
                                        ]),
                                        ...(patients.length ? patients.slice(0,2).map(p => ({
                                            type: 'Patient',
                                            text: `New patient registered: ${p.name} (${p.registrationNumber})`
                                        })) : [
                                            {type: 'Patient', text: 'New patient registered: Alex Brown (987654321)'}
                                        ]),
                                        ...(messages.length ? messages.slice(0,1).map(m => ({
                                            type: 'Message',
                                            text: `Message from ${m.sender}: "${m.text}"`
                                        })) : [
                                            {type: 'Message', text: 'Message from Reception: "Patient arrived for checkup."'
                                        }])
                                    ].map((item, idx) => (
                                        <li key={idx}>
                                            <span style={{
                                                fontWeight: 600,
                                                color: item.type === 'Appointment' ? accentColor : item.type === 'Patient' ? '#388e3c' : '#fbc02d'
                                            }}>
                                                {item.type}:
                                            </span> {item.text}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        {/* Statistics Graph: Admission History */}
                        <div style={{
                            background: '#fff',
                            borderRadius: 12,
                            boxShadow: '0 2px 12px #e3eafc',
                            padding: 32,
                            border: '1.5px solid #e3eafc',
                            marginBottom: 24
                        }}>
                            <h3 style={{marginBottom: 18, color: accentColor, fontWeight: 700, fontSize: '1.2rem'}}>Admission History (Last 6 Months)</h3>
                            <div style={{overflowX: 'auto', paddingBottom: 8}}>
                                <svg
                                    width={chartLeftPad + (barWidth + barGap) * admissionData.length + 180} // was +120
                                    height={chartHeight + chartTopPad + 60} // was +40
                                    style={{ display: 'block', margin: '0 auto', background: 'linear-gradient(180deg, #f7fafd 80%, #e3eafc 100%)', borderRadius: '10px' }}
                                >
                                    {/* Y-axis grid lines and labels */}
                                    {[0.25, 0.5, 0.75, 1].map((frac, i) => {
                                        const y = chartTopPad + chartHeight * frac;
                                        const label = Math.round(maxValue * (1 - frac));
                                        return (
                                            <g key={i}>
                                                <line
                                                    x1={chartLeftPad - 10}
                                                    x2={chartLeftPad + (barWidth + barGap) * admissionData.length - barGap + 190} // was +130
                                                    y1={y}
                                                    y2={y}
                                                    stroke="#e3eafc"
                                                    strokeDasharray="4"
                                                />
                                                <text x={chartLeftPad - 18} y={y + 5} fontSize="15" fill="#7b809a" textAnchor="end">{label}</text>
                                            </g>
                                        );
                                    })}
                                    {/* X-axis */}
                                    <line
                                        x1={chartLeftPad - 10}
                                        x2={chartLeftPad + (barWidth + barGap) * admissionData.length - barGap + 190} // was +130
                                        y1={chartTopPad + chartHeight}
                                        y2={chartTopPad + chartHeight}
                                        stroke="#b0b8d1"
                                        strokeWidth="2"
                                    />
                                    {/* Bars */}
                                    {admissionData.map((d, idx) => {
                                        const barHeight = (d.value / maxValue) * chartHeight;
                                        // shift bars right to match new width
                                        const x = chartLeftPad + idx * (barWidth + barGap) + 90; // was +60
                                        const y = chartTopPad + chartHeight - barHeight;
                                        const isHovered = hoveredBar === idx;
                                        return (
                                            <g key={d.month}>
                                                <rect
                                                    x={x}
                                                    y={isHovered ? y - 14 : y} // was -10
                                                    width={barWidth}
                                                    height={isHovered ? barHeight + 14 : barHeight} // was +10
                                                    fill={isHovered ? "#1565c0" : (idx % 2 === 0 ? "#1976d2" : "#90caf9")}
                                                    rx="10" // was 8
                                                    style={{
                                                        transition: 'all 0.2s cubic-bezier(.4,2,.6,1)'
                                                    }}
                                                    onMouseEnter={() => setHoveredBar(idx)}
                                                    onMouseLeave={() => setHoveredBar(null)}
                                                />
                                                {/* Value label on hover */}
                                                {isHovered && (
                                                    <text
                                                        x={x + barWidth / 2}
                                                        y={y - 20} // was -16
                                                        fontSize="16" // was 14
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
                                                    y={chartTopPad + chartHeight + 30} // was +22
                                                    fontSize="15" // was 13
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
                        {/* Recent Patients */}
                        <div style={{
                            background: '#fff',
                            borderRadius: 12,
                            boxShadow: '0 2px 8px #e3eafc',
                            padding: 24,
                            border: '1.5px solid #e3eafc',
                            marginBottom: 24
                        }}>
                            <h3 style={{marginBottom: 12, color: accentColor, fontWeight: 700, fontSize: '1.1rem'}}>Recent Patients</h3>
                            <ul style={{color: '#232946', fontSize: '15px', margin: 0, paddingLeft: 18}}>
                                {(patients.length ? patients.slice(0, 5) : [
                                    { name: "Jane Smith", registrationNumber: "123456789", condition: "Flu", age: 21 },
                                    { name: "Alex Brown", registrationNumber: "987654321", condition: "Checkup", age: 19 },
                                    { name: "Maria Garcia", registrationNumber: "456789123", condition: "Allergy", age: 22 }
                                ]).map((p, idx) => (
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
                        {/* Register Student Modal */}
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
                    </div>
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
                            <button
                                style={{
                                    background: accentColor,
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 6,
                                    padding: '8px 18px',
                                    fontWeight: 600,
                                    marginBottom: 18,
                                    cursor: 'pointer'
                                }}
                                onClick={() => setShowCreateAppointment(true)}
                            >+ New Appointment</button>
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
                                    <li key={idx} onClick={() => setSelectedPatient(p)} style={{cursor: 'pointer'}}>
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
                            {renderSendMessage()}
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
                    router.push('/Page.js');
                }, 100);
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

    // --- Layout ---
    return (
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
                    position: 'fixed',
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
                        {sections.map((item) => (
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
                                onClick={() => {
                                    if (item === "Logout") {
                                        router.push('/');
                                    } else {
                                        setSelectedSection(item);
                                    }
                                }}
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
            {/* Main */}
            <main style={{
                flex: 1,
                minHeight: '100vh',
                position: 'relative',
                marginLeft: sidebarOpen ? '220px' : '0',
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
                    position: 'fixed',
                    top: 0,
                    left: sidebarOpen ? '220px' : '0',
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
                            color: accentColor,
                            position: 'relative'
                        }} title="Notifications"
                            aria-label="Notifications"
                            tabIndex={0}
                            onClick={() => setSelectedSection("Notifications")}
                        >
                            🔔
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute', top: '-6px', right: '-6px',
                                    background: '#d32f2f', color: '#fff', borderRadius: '50%',
                                    fontSize: '12px', padding: '2px 6px', fontWeight: 700
                            }}>{unreadCount}</span>
                            )}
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
                                {doctorName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)}
                            </div>
                            <button
                                style={{
                                    marginLeft: 10, background: '#fff', color: accentColor,
                                    border: `1.5px solid ${accentColor}`, borderRadius: 6,
                                    padding: '6px 12px', fontWeight: 600, cursor: 'pointer'
                                }}
                                onClick={() => setShowProfile(true)}
                            >Profile</button>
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
                    {loading && <div style={{color: accentColor, fontWeight: 600}}>Loading...</div>}
                    {error && <div style={{color: '#d32f2f', fontWeight: 600}}>{error}</div>}
                    {renderSection()}
                    {showCreateAppointment && renderCreateAppointment()}
                    {selectedPatient && renderPatientModal()}
                </div>
            </main>
        </div>
    );
}