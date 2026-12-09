import { useState } from 'react'
import './App.css'

const couples = [
  { names: 'Prasanna & Kavya', tag: '#Traveling', image: 'photo-1532712938310-34cb3982ef74' },
  { names: 'Nagendra & Blue', tag: '#Acting', image: 'photo-1516589178581-6cd7833ae3b2' },
  { names: 'Harshita & Ranjit', tag: '#Singing', image: 'photo-1519741497674-611481863552' },
  { names: 'Ganesh & Geetha', tag: '#Traveling', image: 'photo-1522673607200-164d1b6ce486' },
  { names: 'Divya & Ravi', tag: '#Cooking', image: 'photo-1529636798458-92182e662485' },
]

const suggestedMatches = [
  { name: 'Chilakapati Venkat Madhav', age: 33, height: `5'6"`, education: 'B.Tech.', work: 'Software Professional', income: '₹ 18 - 20 lakhs per annum', city: 'Visakhapatnam', image: 'photo-1500648767791-00dcc994a43e' },
  { name: 'Yasu Raju', age: 31, height: `5'0"`, education: 'B.Tech.', work: 'Teaching / Academician', income: '₹ 4 - 5 lakhs per annum', city: 'Bobbili', image: 'photo-1506794778202-cad84cf45f1d' },
  { name: 'Kiran Kumar', age: 30, height: `5'8"`, education: 'MBA', work: 'Business Analyst', income: '₹ 10 - 12 lakhs per annum', city: 'Hyderabad', image: 'photo-1519085360753-af0119f7cbe7' },
  { name: 'Sandeep Reddy', age: 32, height: `5'9"`, education: 'M.Tech.', work: 'Engineer', income: '₹ 12 - 15 lakhs per annum', city: 'Vijayawada', image: 'photo-1507003211169-0a1dd7228f2d' },
  { name: 'Arjun Varma', age: 29, height: `5'7"`, education: 'B.Com.', work: 'Finance Professional', income: '₹ 8 - 10 lakhs per annum', city: 'Guntur', image: 'photo-1507591064344-4c6ce005b128' },
  { name: 'Naveen Babu', age: 34, height: `5'10"`, education: 'MCA', work: 'IT Consultant', income: '₹ 15 - 18 lakhs per annum', city: 'Warangal', image: 'photo-1535713875002-d1d0cf377263' },
  { name: 'Rahul Krishna', age: 30, height: `5'8"`, education: 'B.E.', work: 'Product Designer', income: '₹ 10 - 12 lakhs per annum', city: 'Tirupati', image: 'photo-1463453091185-61582044d556' },
  { name: 'Vamsi Krishna', age: 32, height: `5'9"`, education: 'M.S.', work: 'Software Professional', income: '₹ 20 - 25 lakhs per annum', city: 'Hyderabad', image: 'photo-1504257432389-52343af06ae3' },
  { name: 'Praveen Kumar', age: 31, height: `5'7"`, education: 'MBA', work: 'Marketing Manager', income: '₹ 9 - 12 lakhs per annum', city: 'Rajahmundry', image: 'photo-1517841905240-472988babdf9' },
  { name: 'Sai Charan', age: 28, height: `5'6"`, education: 'B.Tech.', work: 'Civil Engineer', income: '₹ 6 - 8 lakhs per annum', city: 'Nellore', image: 'photo-1504593811423-6dd665756598' },
]

function App() {
  const [isLogin, setIsLogin] = useState(false)
  const [showBasicDetails, setShowBasicDetails] = useState(false)
  const [detailsStep, setDetailsStep] = useState(1)
  const [physicalStatus, setPhysicalStatus] = useState('Normal')
  const [maritalStatus, setMaritalStatus] = useState('')
  const [familyStatus, setFamilyStatus] = useState('')
  const [familyStatusError, setFamilyStatusError] = useState(false)
  const [detailsSaved, setDetailsSaved] = useState(false)
  const [showAddPhoto, setShowAddPhoto] = useState(false)
  const [showMatches, setShowMatches] = useState(false)
  const [showVerifyProfile, setShowVerifyProfile] = useState(false)
  const [showSelfieUpload, setShowSelfieUpload] = useState(false)
  const [selfiePreview, setSelfiePreview] = useState('')
  const [verificationMessage, setVerificationMessage] = useState('')
  const [selectedMatches, setSelectedMatches] = useState(suggestedMatches.map((_, index) => index))
  const [photoPreview, setPhotoPreview] = useState('')
  const [onboardingComplete, setOnboardingComplete] = useState(false)
  const [message, setMessage] = useState('')

  function submitForm(event) {
    event.preventDefault()
    if (isLogin) {
      setShowBasicDetails(true)
      setMessage('')
      return
    }
    setMessage('Your profile details are ready.')
  }

  if (showAddPhoto) {
    return <main className="basic-details-page photo-onboarding-page">
      <header className="details-header">
        <a className="matrimony-brand" href="#home" aria-label="Two Hearts home">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>two</span>hearts</strong></span>
        </a>
        <p>Need help? Call <strong>☎ &nbsp;+91 7550022982</strong></p>
      </header>
      {onboardingComplete ? <section className="onboarding-done"><div className="done-check">✓</div><h1>Your profile is ready</h1><p>You can update your profile and preferences any time.</p></section> : showSelfieUpload ? <section className="selfie-content">
        <button className="selfie-back" type="button" aria-label="Back to profile verification" onClick={() => setShowSelfieUpload(false)}>←</button>
        <div className="verify-panel selfie-panel">
          <div className="verify-art selfie-art" aria-hidden="true">{selfiePreview ? <img src={selfiePreview} alt="Selfie preview" /> : <div className="photo-avatar-frame"><div className="avatar-illustration"><span className="avatar-hair" /><span className="avatar-face" /><span className="avatar-body" /></div></div>}</div>
          <div className="verify-divider" />
          <div className="selfie-upload-copy"><h1>Add photo to verify with Selfie</h1><p>We will match your selfie with your profile photo for verification.</p>
            <label className="selfie-upload-button">{selfiePreview ? 'Change photo' : 'Add photo'}<input type="file" accept="image/*" capture="user" onChange={(event) => { const file = event.target.files?.[0]; if (file) setSelfiePreview(URL.createObjectURL(file)) }} /></label>
            {selfiePreview && <button className="selfie-submit-button" type="button" onClick={() => setOnboardingComplete(true)}>Submit selfie</button>}
          </div>
        </div>
      </section> : showVerifyProfile ? <section className="verify-content">
        <div className="verify-title-row"><h1>Verify Profile</h1><button type="button" onClick={() => setOnboardingComplete(true)}>Skip for now <span aria-hidden="true">›</span></button></div>
        <div className="verify-panel">
          <div className="verify-art" aria-hidden="true"><div className="verify-glow" /><svg viewBox="0 0 280 280" role="img"><circle cx="126" cy="91" r="38" /><path d="M43 220c8-53 39-83 83-83s75 30 83 83" /><path className="shield" d="M190 150l48 17v42c0 31-22 51-48 67-26-16-48-36-48-67v-42z" /><path className="check" d="m169 207 15 15 29-31" /></svg></div>
          <div className="verify-divider" />
          <div className="verify-options"><h2>To verify your profile<br />select one of the options<br />below:</h2>
            <button className="verify-option" type="button" onClick={() => setVerificationMessage('Please call 91-9994363922 from your registered number to verify your profile.')}><span className="verify-option-icon" aria-hidden="true">☎</span><span><strong>Call us to verify</strong><small>Call 91-9994363922 from<br /> your registered number</small></span><b aria-hidden="true">›</b></button>
            <button className="verify-option" type="button" onClick={() => { setVerificationMessage(''); setShowSelfieUpload(true) }}><span className="verify-option-icon selfie-icon" aria-hidden="true">▣</span><span><strong>Ask your daughter to<br /> verify via Selfie</strong><small>Request your daughter to<br /> verify the profile instantly with<br /> a selfie</small></span><b aria-hidden="true">›</b></button>
            {verificationMessage && <p className="verification-message" role="status">{verificationMessage}</p>}
          </div>
        </div>
      </section> : showMatches ? <section className="matches-content">
        <div className="matches-title-row"><div><h1>Best <span>matches</span> based on your preferences!</h1><p>Send interest and connect with them to speed up your partner search.</p></div><button type="button" onClick={() => setShowVerifyProfile(true)}>Skip for now <span aria-hidden="true">›</span></button></div>
        <div className="matches-panel">
          <div className="matches-list">{suggestedMatches.map((match, index) => <article className="match-card" key={match.name}>
            <img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=300&h=300&q=80`} alt={`${match.name} profile`} />
            <div className="match-info"><h2>{match.name}</h2><p>{match.age} yrs · {match.height} · Adi Andhra · {match.education} · {match.work} ·<br className="match-line-break" /> {match.income} · {match.city}</p></div>
            <label className="match-select" aria-label={`Select ${match.name}`}><input type="checkbox" checked={selectedMatches.includes(index)} onChange={(event) => setSelectedMatches(event.target.checked ? [...selectedMatches, index] : selectedMatches.filter((selected) => selected !== index))} /><span aria-hidden="true">✓</span></label>
          </article>)}</div>
          <button className="send-interest-button" type="button" disabled={!selectedMatches.length} onClick={() => setShowVerifyProfile(true)}>Send interest ({selectedMatches.length})</button>
        </div>
      </section> : <section className="photo-content">
        <div className="photo-title-row"><h1>Add photo</h1><button type="button" onClick={() => setShowMatches(true)}>Skip for now <span aria-hidden="true">›</span></button></div>
        <div className="photo-card">
          <div className="photo-info">
            <div className="photo-avatar-frame">
              {photoPreview ? <img className="uploaded-photo" src={photoPreview} alt="Selected profile" /> : <div className="avatar-illustration" aria-hidden="true"><span className="avatar-hair" /><span className="avatar-face" /><span className="avatar-body" /></div>}
            </div>
            <h2>Add your daughter's photo for better responses</h2>
            <h3>Benefits of adding photo</h3>
            <p className="photo-benefit"><span aria-hidden="true">♧</span> 90% members prefer to contact only profiles with photo</p>
            <p className="photo-benefit"><span aria-hidden="true">♧</span> 10 times more responses</p>
            <h3 className="photo-preference">Members prefer viewing profiles with photos</h3>
          </div>
          <div className="photo-upload-area">
            <div className="photo-upload-icon" aria-hidden="true">＋</div>
            <h2>{photoPreview ? 'Photo selected' : 'Add a profile photo'}</h2>
            <p>Choose a clear, recent photo to help people get to know your profile.</p>
            <label className="photo-upload-button">{photoPreview ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setPhotoPreview(URL.createObjectURL(file)) }} /></label>
            <small>JPG or PNG · Max 10 MB</small>
            <button className="photo-continue" type="button" onClick={() => setShowMatches(true)}>{photoPreview ? 'Continue' : 'Skip photo and continue'} <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>}
    </main>
  }

  if (showBasicDetails) {
    return <main className="basic-details-page">
      <header className="details-header">
        <a className="matrimony-brand" href="#home" aria-label="Two Hearts home">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>two</span>hearts</strong></span>
        </a>
        <p>Need help? Call <strong>☎ &nbsp;+91 7550022982</strong></p>
      </header>
      <section className="details-content">
        <div className="details-step"><button type="button" aria-label={detailsStep === 1 ? 'Back to login' : 'Go to previous step'} onClick={() => { if (detailsStep === 1) setShowBasicDetails(false); else { setDetailsStep(detailsStep - 1); setDetailsSaved(false) } }}>←</button><strong>{detailsStep === 1 ? 'Basic Details' : detailsStep === 2 ? 'Personal and Religious Details' : detailsStep === 3 ? 'Location and Professional Details' : 'Additional Details'}</strong><span>Step {detailsStep}/4</span></div>
        {detailsStep === 1 ? <form className="details-card" onSubmit={(event) => { event.preventDefault(); setDetailsStep(2) }}>
          <div className="details-fields">
            <h1>Daughter's date of birth</h1>
            <div className="birth-date-fields">
              <select aria-label="Day" defaultValue="02" required>{Array.from({ length: 31 }, (_, index) => { const day = String(index + 1).padStart(2, '0'); return <option key={day}>{day}</option> })}</select>
              <select aria-label="Month" defaultValue="Apr" required>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => <option key={month}>{month}</option>)}</select>
              <select aria-label="Year" defaultValue="1999" required>{Array.from({ length: 87 }, (_, index) => { const year = String(2008 - index); return <option key={year}>{year}</option> })}</select>
            </div>
            <label className="tongue-label" htmlFor="mother-tongue">Daughter's Mother Tongue</label>
            <select className="mother-tongue" id="mother-tongue" defaultValue="Telugu" required>
              {['Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Hindi', 'English', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Other'].map((language) => <option key={language}>{language}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : detailsStep === 2 ? <form className="details-card personal-card" onSubmit={(event) => { event.preventDefault(); setDetailsStep(3); setDetailsSaved(false) }}>
          <div className="details-fields personal-fields">
            <h1>Personal Details</h1>
            <label className="personal-label" htmlFor="height">Height</label>
            <select id="height" className="wide-detail-select" defaultValue="" required>
              <option value="" disabled>Select daughter's height</option>
              {Array.from({ length: 25 }, (_, index) => { const inches = index + 48; return <option key={inches}>{`${Math.floor(inches / 12)}' ${inches % 12}"`}</option> })}
            </select>
            <fieldset className="choice-group">
              <legend>Daughter's physical status</legend>
              <div className="choice-pills">
                {['Normal', 'Physically challenged'].map((status) => <button className={physicalStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => setPhysicalStatus(status)}>{status}</button>)}
              </div>
            </fieldset>
            <fieldset className="choice-group marital-group">
              <legend>Daughter's marital status</legend>
              <div className="choice-pills marital-pills">
                {['Never married', 'Widow', 'Awaiting divorce', 'Divorced'].map((status) => <button className={maritalStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => setMaritalStatus(status)}>{status}</button>)}
              </div>
            </fieldset>
            <label className="personal-label religion-label" htmlFor="religion">Religion</label>
            <select id="religion" className="wide-detail-select" defaultValue="" required>
              <option value="" disabled>Select religion</option>
              {['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'].map((religion) => <option key={religion}>{religion}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : detailsStep === 3 ? <form className="details-card personal-card professional-card" onSubmit={(event) => { event.preventDefault(); setDetailsStep(4); setDetailsSaved(false) }}>
          <div className="details-fields personal-fields">
            <h1>Location Details</h1>
            <select className="wide-detail-select" aria-label="Resident country" defaultValue="" required>
              <option value="" disabled>Select daughter's resident country</option>
              {['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Other'].map((country) => <option key={country}>{country}</option>)}
            </select>
            <h2 className="professional-heading">Professional Details</h2>
            <select className="wide-detail-select" aria-label="Education details" defaultValue="" required>
              <option value="" disabled>Select daughter's education details</option>
              {['High school', 'Diploma', 'Bachelor degree', 'Master degree', 'Doctorate', 'Professional degree', 'Other'].map((education) => <option key={education}>{education}</option>)}
            </select>
            <select className="wide-detail-select" aria-label="Employment type" defaultValue="" required>
              <option value="" disabled>Select daughter's employment type</option>
              {['Private company', 'Government / Public sector', 'Business / Self employed', 'Defence', 'Not working', 'Other'].map((employment) => <option key={employment}>{employment}</option>)}
            </select>
            <select className="wide-detail-select" aria-label="Occupation" defaultValue="" required>
              <option value="" disabled>Select daughter's occupation</option>
              {['Software professional', 'Doctor', 'Teacher', 'Engineer', 'Accountant', 'Business owner', 'Civil services', 'Other'].map((occupation) => <option key={occupation}>{occupation}</option>)}
            </select>
            <h2 className="professional-heading income-heading">Annual Income</h2>
            <label className="tongue-label income-label" htmlFor="income-currency">Daughter's Annual Income Currency (Optional)</label>
            <select className="mother-tongue" id="income-currency" defaultValue="INR - India">
              {['INR - India', 'USD - United States', 'GBP - United Kingdom', 'CAD - Canada', 'AUD - Australia', 'AED - UAE'].map((currency) => <option key={currency}>{currency}</option>)}
            </select>
            <select className="wide-detail-select income-select" aria-label="Annual income (optional)" defaultValue="">
              <option value="">Select daughter's annual income (Optional)</option>
              {['Under ₹1 lakh', '₹1–2 lakhs', '₹2–5 lakhs', '₹5–10 lakhs', '₹10–20 lakhs', 'Above ₹20 lakhs', 'Not specified'].map((income) => <option key={income}>{income}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : <form className="details-card additional-card" onSubmit={(event) => { event.preventDefault(); if (!familyStatus) { setFamilyStatusError(true); return } setFamilyStatusError(false); setDetailsSaved(true); setShowAddPhoto(true) }}>
          <div className="details-fields additional-fields">
            <h1>Select family status</h1>
            <div className="choice-pills family-pills">
              {['Middle class', 'Upper middle class', 'Rich / Affluent (Elite)'].map((status) => <button className={familyStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => { setFamilyStatus(status); setFamilyStatusError(false); setDetailsSaved(false) }}>{status}</button>)}
            </div>
            {familyStatusError && <p className="details-error" role="alert">Please select a family status.</p>}
            <button className="details-next" type="submit">{detailsSaved ? 'Submitted' : 'Submit'}</button>
            {detailsSaved && <p className="details-success" role="status">Your profile details have been submitted successfully.</p>}
          </div>
        </form>}
      </section>
    </main>
  }

  return (
    <main className="matrimony-page">
      <header className="site-header">
        <a className="matrimony-brand" href="#home" aria-label="Two Hearts home">
          <span className="brand-mark" aria-hidden="true"><i /><i /></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>two</span>hearts</strong></span>
        </a>
        <nav className="header-actions" aria-label="Account and help">
          <span>Already a member?</span>
          <button className="login-toggle" type="button" onClick={() => { setIsLogin(!isLogin); setMessage('') }}>{isLogin ? 'REGISTER' : 'LOG IN'}</button>
          <a className="help-link" href="#help"><span className="help-icon">?</span> Help <span aria-hidden="true">⌄</span></a>
        </nav>
      </header>

      <section className="landing-content">
        <div className="hero-copy">
          <p className="hero-kicker">A beautiful beginning starts here</p>
          <h1>The biggest and most trusted matrimony service for Telugu people.</h1>
          <p className="hero-subtitle">Now find matches based on your hobbies &amp; interests</p>
          <div className="trust-note"><span aria-hidden="true">♡</span> Meaningful connections. Made for you.</div>
        </div>

        <section className="registration-card" aria-label={isLogin ? 'Log in' : 'Create a matrimony profile'}>
          <div className="card-heading">{isLogin ? 'Welcome back' : 'Create a Matrimony Profile'}</div>
          <div className="card-body">
            <h2>{isLogin ? 'Log in to your account' : 'Find your perfect match'}</h2>
            <form onSubmit={submitForm}>
              {isLogin ? <>
                <input aria-label="Email or mobile number" type="text" placeholder="Email or mobile number" required />
                <input aria-label="Password" type="password" placeholder="Enter your password" required />
              </> : <>
                <select aria-label="Profile created for" defaultValue="" required>
                  <option value="" disabled>Profile created for</option>
                  <option>Myself</option><option>My son</option><option>My daughter</option><option>My brother</option><option>My sister</option><option>My friend</option><option>My relative</option>
                </select>
                <input aria-label="Name" type="text" placeholder="Enter the name" autoComplete="name" required />
                <div className="phone-row"><select aria-label="Country calling code" defaultValue="+91"><option>+91</option><option>+1</option><option>+44</option><option>+61</option></select><input aria-label="Phone number" type="tel" placeholder="Enter Number" autoComplete="tel" required /></div>
              </>}
              <button className="register-button" type="submit">{isLogin ? 'LOG IN' : 'REGISTER FREE'} <span aria-hidden="true">⟶</span></button>
              <p className="form-message" role="status">{message}</p>
              <p className="terms-note">By clicking {isLogin ? 'log in' : 'register free'}, I agree to the <a href="#terms">T&amp;C</a> and <a href="#privacy">Privacy Policy</a>.</p>
            </form>
          </div>
        </section>
      </section>

      <div className="couple-gallery" aria-label="Happy couples">
        {couples.map((couple, index) => <article className={`couple-card couple-card-${index + 1}`} key={couple.names}>
          <img src={`https://images.unsplash.com/${couple.image}?auto=format&fit=crop&w=600&q=80`} alt={`${couple.names} celebrating together`} />
          <div className="couple-caption"><strong>{couple.names}</strong><span>{couple.tag}</span></div>
        </article>)}
      </div>
    </main>
  )
}

export default App
