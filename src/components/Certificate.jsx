import React from 'react';

export default function Certificate({ studentName, examName, date, score }) {
  return (
    <div style={{
      position: 'relative',
      maxWidth: '800px',
      margin: '0 auto',
      padding: '40px',
      background: 'linear-gradient(135deg, #1A1C29, #0B0D17)',
      border: '8px double var(--gold)',
      borderRadius: '12px',
      boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
      color: 'white',
      textAlign: 'center',
      fontFamily: `'Outfit', sans-serif`,
      overflow: 'hidden'
    }}>
      {/* Decorative corners */}
      <div style={{ position: 'absolute', top: '10px', left: '10px', fontSize: '2rem' }}>✨</div>
      <div style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '2rem' }}>✨</div>
      <div style={{ position: 'absolute', bottom: '10px', left: '10px', fontSize: '2rem' }}>✨</div>
      <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontSize: '2rem' }}>✨</div>

      <div style={{
        fontFamily: `'Baloo 2', cursive`,
        fontSize: '3.5rem',
        color: 'var(--gold)',
        textShadow: '0 4px 10px rgba(249, 168, 38, 0.3)',
        marginBottom: '10px'
      }}>
        Certificate of Achievement
      </div>

      <p style={{ fontSize: '1.2rem', color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '30px' }}>
        This is to certify that
      </p>

      <h1 style={{
        fontSize: '4rem',
        fontFamily: `'Baloo 2', cursive`,
        background: 'linear-gradient(90deg, #FFFFFF, #A0AABF)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        margin: '20px 0',
        lineHeight: 1
      }}>
        {studentName}
      </h1>

      <p style={{ fontSize: '1.2rem', color: 'var(--text-sub)', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
        has successfully completed the <strong>{examName}</strong> examination with an outstanding score of <strong style={{color: 'var(--green)'}}>{score}%</strong>.
      </p>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: '60px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        paddingTop: '20px'
      }}>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>EduVibe Academy</div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>Authorized Organization</div>
        </div>
        
        <div style={{ fontSize: '5rem', lineHeight: '0.8', filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.5))' }}>
          🏆
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{date}</div>
          <div style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>Date of Issue</div>
        </div>
      </div>
    </div>
  );
}
