'use client';
import style from './Doctor.module.css';
import Logo from './Logo.svg';
import { useState } from 'react';

export default function Doctor(){
    const doctorName = "Dr. John Doe";
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Accent color for highlights
    const accentColor = "#1976d2";

    // Admission history mock data
    const admissionData = [
        { month: "Jan", value: 30 },
        { month: "Feb", value: 18 },
        { month: "Mar", value: 35 },
        { month: "Apr", value: 15 },
        { month: "May", value: 28 },
        { month: "Jun", value: 10 }
    ];
    const maxValue = Math.max(...admissionData.map(d => d.value));
    const chartHeight = 320;
    const barWidth = 56;
    const barGap = 36;
    const chartLeftPad = 60;
    const chartTopPad = 30;

    // For hover animation
    const [hoveredBar, setHoveredBar] = useState(null);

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
                        {[
                            "Dashboard", "Calendar", "Appointments", "Patients",
                            "Messages", "Notifications", "Payment Info", "Settings", "LogOut"
                        ].map((item, idx) => (
                            <li
                                key={item}
                                className={style.sidebarItem}
                                style={{
                                    padding: '12px 32px',
                                    cursor: 'pointer',
                                    fontWeight: 500,
                                    fontSize: '15px',
                                    borderLeft: idx === 0 ? `4px solid ${accentColor}` : '4px solid transparent',
                                    background: idx === 0 ? 'rgba(25,118,210,0.08)' : 'none',
                                    color: idx === 0 ? accentColor : '#fff',
                                    transition: 'background 0.2s, color 0.2s, border-left 0.2s'
                                }}
                                onMouseOver={e => {
                                    e.currentTarget.style.background = 'rgba(25,118,210,0.13)';
                                    e.currentTarget.style.color = accentColor;
                                }}
                                onMouseOut={e => {
                                    e.currentTarget.style.background = idx === 0 ? 'rgba(25,118,210,0.08)' : 'none';
                                    e.currentTarget.style.color = idx === 0 ? accentColor : '#fff';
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
                            placeholder="Search..."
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
                    marginTop: '82px', // add margin to offset fixed header (header height + padding)
                }}>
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
                </div>
            </main>
        </div>
    )
}