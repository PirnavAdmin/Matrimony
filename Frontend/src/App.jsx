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
  { name: 'Chilakapati Venkat Madhav', age: 33, height: `5'6"`, education: 'B.Tech.', work: 'Software Professional', income: '₹ 18 - 20 lakhs per annum', city: 'Visakhapatnam', image: 'photo-1694871420319-0ee2bab9c1a5' },
  { name: 'Yasu Raju', age: 31, height: `5'0"`, education: 'B.Tech.', work: 'Teaching / Academician', income: '₹ 4 - 5 lakhs per annum', city: 'Bobbili', image: 'photo-1694871420752-20853fc10a33' },
  { name: 'Kiran Kumar', age: 30, height: `5'8"`, education: 'MBA', work: 'Business Analyst', income: '₹ 10 - 12 lakhs per annum', city: 'Hyderabad', image: 'photo-1694871420680-88c06ab9cc49' },
  { name: 'Sandeep Reddy', age: 32, height: `5'9"`, education: 'M.Tech.', work: 'Engineer', income: '₹ 12 - 15 lakhs per annum', city: 'Vijayawada', image: 'photo-1694871420416-9feeb629dda4' },
  { name: 'Arjun Varma', age: 29, height: `5'7"`, education: 'B.Com.', work: 'Finance Professional', income: '₹ 8 - 10 lakhs per annum', city: 'Guntur', image: 'photo-1694871420298-52ce0615ab1a' },
  { name: 'Naveen Babu', age: 34, height: `5'10"`, education: 'MCA', work: 'IT Consultant', income: '₹ 15 - 18 lakhs per annum', city: 'Warangal', image: 'photo-1694871420593-40692c333a78' },
  { name: 'Rahul Krishna', age: 30, height: `5'8"`, education: 'B.E.', work: 'Product Designer', income: '₹ 10 - 12 lakhs per annum', city: 'Tirupati', image: 'photo-1694871420741-be740bd6917d' },
  { name: 'Vamsi Krishna', age: 32, height: `5'9"`, education: 'M.S.', work: 'Software Professional', income: '₹ 20 - 25 lakhs per annum', city: 'Hyderabad', image: 'photo-1694871420319-0ee2bab9c1a5' },
  { name: 'Praveen Kumar', age: 31, height: `5'7"`, education: 'MBA', work: 'Marketing Manager', income: '₹ 9 - 12 lakhs per annum', city: 'Rajahmundry', image: 'photo-1694871420752-20853fc10a33' },
  { name: 'Sai Charan', age: 28, height: `5'6"`, education: 'B.Tech.', work: 'Civil Engineer', income: '₹ 6 - 8 lakhs per annum', city: 'Nellore', image: 'photo-1694871420680-88c06ab9cc49' },
]


const femaleSuggestedMatches = [
  { name: 'Ananya Reddy', age: 28, height: "5'4\"", education: 'B.Tech.', work: 'Software Professional', income: 'Rs 8 - 10 lakhs', city: 'Hyderabad', image: 'photo-1626193082710-a16206f819f2' },
  { name: 'Kavya Lakshmi', age: 27, height: "5'3\"", education: 'M.Sc.', work: 'Teacher', income: 'Rs 4 - 6 lakhs', city: 'Vijayawada', image: 'photo-1698268297105-02f0ec7a438b' },
  { name: 'Mounika Devi', age: 30, height: "5'5\"", education: 'MBA', work: 'Business Analyst', income: 'Rs 7 - 9 lakhs', city: 'Visakhapatnam', image: 'photo-1649140338036-a740e72d5581' },
  { name: 'Sravani Kumar', age: 29, height: "5'2\"", education: 'B.Com.', work: 'Finance Professional', income: 'Rs 5 - 7 lakhs', city: 'Guntur', image: 'photo-1613091335538-6abf4f16ff39' },
  { name: 'Harika Rao', age: 28, height: "5'4\"", education: 'M.Tech.', work: 'Engineer', income: 'Rs 9 - 12 lakhs', city: 'Tirupati', image: 'photo-1631606929991-200006582c09' },
  { name: 'Divya Sri', age: 31, height: "5'3\"", education: 'MCA', work: 'IT Consultant', income: 'Rs 10 - 12 lakhs', city: 'Warangal', image: 'photo-1750008571760-dbda1dd0bd05' },
  { name: 'Pavani G', age: 26, height: "5'5\"", education: 'B.E.', work: 'Product Designer', income: 'Rs 6 - 8 lakhs', city: 'Nellore', image: 'photo-1626193082710-a16206f819f2' },
  { name: 'Bhavya Rani', age: 32, height: "5'4\"", education: 'M.S.', work: 'Software Professional', income: 'Rs 14 - 18 lakhs', city: 'Hyderabad', image: 'photo-1698268297105-02f0ec7a438b' },
  { name: 'Keerthana', age: 30, height: "5'3\"", education: 'MBA', work: 'Marketing Manager', income: 'Rs 8 - 10 lakhs', city: 'Rajahmundry', image: 'photo-1649140338036-a740e72d5581' },
  { name: 'Nandini R', age: 27, height: "5'2\"", education: 'B.Tech.', work: 'Civil Engineer', income: 'Rs 5 - 7 lakhs', city: 'Bobbili', image: 'photo-1613091335538-6abf4f16ff39' },
]

const defaultProfileDetails = {
  birthDay: '02', birthMonth: 'Apr', birthYear: '1999', motherTongue: 'Telugu',
  height: '', physicalStatus: 'Normal', maritalStatus: '', religion: '',
  country: '', education: '', employment: '', occupation: '',
  incomeCurrency: 'INR - India', income: '', familyStatus: '',
}

function getKnownGender(profileFor) {
  if (['My son', 'My brother'].includes(profileFor)) return 'Male'
  if (['My daughter', 'My sister'].includes(profileFor)) return 'Female'
  return ''
}

function readProfileDetails(email) {
  try {
    const savedDetails = JSON.parse(localStorage.getItem(`twohearts-profile-details:${email}`) || '{}')
    if (savedDetails.details) return savedDetails
    const accounts = JSON.parse(localStorage.getItem('twohearts-accounts') || '[]')
    const account = accounts.find((entry) => entry.email?.toLowerCase() === email?.toLowerCase())
    return account?.profileDetails ? { ...savedDetails, details: account.profileDetails } : savedDetails
  } catch {
    return {}
  }
}

function App() {
  const [isLogin, setIsLogin] = useState(false)
  const [showDashboard, setShowDashboard] = useState(false)
  const [showSwitchAccount, setShowSwitchAccount] = useState(false)
  const [accountSwitchMessage, setAccountSwitchMessage] = useState('')
  const [dashboardPage, setDashboardPage] = useState('home')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchAge, setSearchAge] = useState('Any age')
  const [searchOccupation, setSearchOccupation] = useState('Any occupation')
  const [selectedConversation, setSelectedConversation] = useState('Kavi')
  const [messageDraft, setMessageDraft] = useState('')
  const [messageThreads, setMessageThreads] = useState([
    { name: 'Kavi', preview: 'Hello, I viewed your profile.', messages: ['Hello, I viewed your profile.'] },
    { name: 'Koppala Rakesh', preview: 'Would like to know more about your family.', messages: ['Would like to know more about your family.'] },
    { name: 'P Jagadeesh', preview: 'Thank you for accepting my interest.', messages: ['Thank you for accepting my interest.'] },
  ])
  const [interestStatuses, setInterestStatuses] = useState({})
  const [matchCategory, setMatchCategory] = useState('Your Matches')
  const [showMatchFilters, setShowMatchFilters] = useState(false)
  const [matchSort, setMatchSort] = useState('Recommended')
  const [activeMatchFilters, setActiveMatchFilters] = useState([])
  const [shortlistedMatches, setShortlistedMatches] = useState([])
  const [hiddenMatches, setHiddenMatches] = useState([])
  const [sentInterests, setSentInterests] = useState([])
  const [selectedDashboardMatch, setSelectedDashboardMatch] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notificationFilter, setNotificationFilter] = useState('All')
  const [loggedInAccount, setLoggedInAccount] = useState(null)
  const [dashboardAction, setDashboardAction] = useState('')
  const [dashboardProfileData, setDashboardProfileData] = useState({})
  const [dashboardActionMessage, setDashboardActionMessage] = useState('')
  const [dashboardPhotoDraft, setDashboardPhotoDraft] = useState('')
  const [verificationMethod, setVerificationMethod] = useState('')
  const [horoscopeDraft, setHoroscopeDraft] = useState({ rasi: '', nakshatra: '', birthTime: '', birthPlace: '' })
  const [profileDraft, setProfileDraft] = useState({ name: '', phone: '', profileFor: '', gender: '' })
  const [profileEditStep, setProfileEditStep] = useState(1)
  const [profileEditDraft, setProfileEditDraft] = useState(defaultProfileDetails)
  const [preferencesDraft, setPreferencesDraft] = useState({ ageRange: '25–35', height: 'Any', education: 'Any', location: 'Any' })
  const [settingsDraft, setSettingsDraft] = useState({ emailNotifications: true, profileVisibility: true })
  const [profileCreatedFor, setProfileCreatedFor] = useState(() => localStorage.getItem('twohearts-profile-for') || '')
  const [photoGender, setPhotoGender] = useState(() => getKnownGender(localStorage.getItem('twohearts-profile-for') || ''))
  const [photoGenderConfirmed, setPhotoGenderConfirmed] = useState(false)
  const [photoGenderError, setPhotoGenderError] = useState('')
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
  const profileSubject = profileCreatedFor === 'Myself' ? 'you' : profileCreatedFor ? profileCreatedFor.replace(/^My /, 'your ') : 'the profile'
  const profilePossessive = profileCreatedFor === 'Myself' ? 'Your' : profileCreatedFor ? `${profileCreatedFor.replace(/^My /, 'Your ')}'s` : "The profile's"
  const dashboardName = loggedInAccount?.name || loggedInAccount?.email?.split('@')[0] || 'Member'
  const signedInGender = loggedInAccount?.gender || getKnownGender(loggedInAccount?.profileFor || profileCreatedFor)
  const displaySuggestedMatches = signedInGender === 'Male' ? femaleSuggestedMatches : suggestedMatches
  const profileCompletion = Math.min(100, 30 + (dashboardProfileData.photo ? 20 : 0) + (dashboardProfileData.verification ? 20 : 0) + (dashboardProfileData.horoscope?.rasi ? 15 : 0))
  const matchingProfiles = displaySuggestedMatches
    .filter((match) => !hiddenMatches.includes(match.name))
    .filter((match) => matchCategory !== 'Shortlisted by you' || shortlistedMatches.includes(match.name))
    .filter((match, index) => matchCategory !== 'Viewed you' || index < 3)
    .filter((match, index) => matchCategory !== 'Shortlisted you' || index >= 3)
    .sort((first, second) => matchSort === 'Age: low to high' ? first.age - second.age : matchSort === 'Age: high to low' ? second.age - first.age : 0)
  const searchedProfiles = displaySuggestedMatches.filter((match) => {
    const queryMatches = `${match.name} ${match.city} ${match.work} ${match.education}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
    const ageMatches = searchAge === 'Any age' || (searchAge === '18–29' ? match.age <= 29 : searchAge === '30–34' ? match.age >= 30 && match.age <= 34 : match.age >= 35)
    const occupationMatches = searchOccupation === 'Any occupation' || match.work.toLowerCase().includes(searchOccupation.toLowerCase())
    return queryMatches && ageMatches && occupationMatches
  })

  function submitForm(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      setMessage('Please complete all required fields before continuing.')
      form.reportValidity()
      return
    }
    if (isLogin) {
      const formData = new FormData(form)
      const loginId = formData.get('loginId')?.toString().trim() ?? ''
      const password = formData.get('password')?.toString() ?? ''
      const isGmail = /^[^\s@]+@gmail\.com$/i.test(loginId)
      const normalizedEmail = loginId.toLowerCase()
      const phoneDigits = loginId.replace(/\D/g, '')
      const isPhone = /^\+?[\d\s().-]+$/.test(loginId) && phoneDigits.length >= 10 && phoneDigits.length <= 15

      if (!isGmail && !isPhone) {
        setMessage('Enter a valid Gmail address or phone number.')
        return
      }

      const accounts = JSON.parse(localStorage.getItem('twohearts-accounts') || '[]')
      const account = accounts.find((savedAccount) => isGmail
        ? savedAccount.email === normalizedEmail
        : savedAccount.phone?.replace(/\D/g, '') === phoneDigits)

      if (!account) {
        const legacyEmails = JSON.parse(localStorage.getItem('twohearts-registered-emails') || '[]')
        setMessage(isGmail && legacyEmails.includes(normalizedEmail)
          ? 'This Gmail was registered before password sign-in was added. Register once more to save your password, then log in.'
          : 'No account was found for that Gmail or phone number. Please register first.')
        return
      }
      if (account.password !== password) {
        setMessage('That password is incorrect. Check it and try again.')
        return
      }

      setLoggedInAccount(account)
      const savedProfileData = readProfileDetails(account.email)
      setDashboardProfileData(savedProfileData)
      setProfileEditDraft({ ...defaultProfileDetails, ...(savedProfileData.details || {}) })
      setShowDashboard(true)
      const savedProfileFor = localStorage.getItem('twohearts-profile-for') || account.profileFor || ''
      setProfileCreatedFor(savedProfileFor)
      setPhotoGender(account.gender || getKnownGender(savedProfileFor))
      setPhotoGenderConfirmed(false)
      setPhotoGenderError('')
      setMessage('')
      return
    }
    const email = new FormData(form).get('email')?.toString().trim().toLowerCase() ?? ''
    if (!/^[^\s@]+@gmail\.com$/i.test(email)) {
      setMessage('Please enter a valid Gmail address ending in @gmail.com.')
      return
    }
    const registeredEmails = JSON.parse(localStorage.getItem('twohearts-registered-emails') || '[]')
    const accounts = JSON.parse(localStorage.getItem('twohearts-accounts') || '[]')
    if (accounts.some((account) => account.email === email)) {
      setMessage('This Gmail address is already registered. Please use another Gmail address or log in.')
      return
    }
    const formData = new FormData(form)
    const profileFor = formData.get('profileFor')?.toString() ?? ''
    const gender = formData.get('gender')?.toString() || getKnownGender(profileFor)
    setProfileCreatedFor(profileFor)
    setPhotoGender(gender)
    setPhotoGenderConfirmed(false)
    setPhotoGenderError('')
    localStorage.setItem('twohearts-profile-for', profileFor)
    const countryCode = formData.get('countryCode')?.toString() ?? '+91'
    const phone = `${countryCode}${formData.get('phone')?.toString().replace(/\D/g, '') ?? ''}`
    const newAccount = { email, phone, password: formData.get('password')?.toString() ?? '', profileFor, gender, name: formData.get('name')?.toString().trim() ?? '' }
    accounts.push(newAccount)
    localStorage.setItem('twohearts-accounts', JSON.stringify(accounts))
    localStorage.setItem('twohearts-registered-emails', JSON.stringify([...new Set([...registeredEmails, email])]))
    setLoggedInAccount(newAccount)
    setDashboardProfileData({})
    setProfileEditDraft(defaultProfileDetails)
    setDetailsStep(1)
    setShowBasicDetails(true)
    setMessage('')
  }

  function saveDashboardProfileData(updates) {
    const nextProfileData = { ...dashboardProfileData, ...updates }
    setDashboardProfileData(nextProfileData)
    if (updates.details) setProfileEditDraft({ ...defaultProfileDetails, ...updates.details })
    if (loggedInAccount?.email) {
      localStorage.setItem(`twohearts-profile-details:${loggedInAccount.email}`, JSON.stringify(nextProfileData))
      if (updates.details) {
        const accounts = JSON.parse(localStorage.getItem('twohearts-accounts') || '[]')
        localStorage.setItem('twohearts-accounts', JSON.stringify(accounts.map((account) => account.email?.toLowerCase() === loggedInAccount.email.toLowerCase() ? { ...account, profileDetails: nextProfileData.details } : account)))
      }
    }
  }

  function saveOnboardingDetails(details) {
    saveDashboardProfileData({ details: { ...(dashboardProfileData.details || {}), ...details } })
  }

  function saveAccountProfile(updates) {
    const updatedAccount = { ...loggedInAccount, ...updates }
    setLoggedInAccount(updatedAccount)
    const accounts = JSON.parse(localStorage.getItem('twohearts-accounts') || '[]')
    localStorage.setItem('twohearts-accounts', JSON.stringify(accounts.map((account) => account.email === updatedAccount.email ? { ...account, ...updates } : account)))
    if (updates.profileFor) localStorage.setItem('twohearts-profile-for', updates.profileFor)
  }

  if (showDashboard) {
    return <main className="dashboard-page">
      <header className="dashboard-header">
        <a className="matrimony-brand" href="#dashboard-home" aria-label="Two Hearts home" onClick={(event) => { event.preventDefault(); setDashboardPage('home'); setDashboardAction(''); setShowNotifications(false); setShowSwitchAccount(false) }}>
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><path className="brand-heart-outer" d="M50 89C42 80 10 57 10 34 10 18 22 8 37 8c7 0 12 4 16 11 4-7 10-11 18-11 15 0 25 11 25 26 0 23-31 46-46 55Z"/><path className="brand-heart-inner" d="M51 76C45 69 28 57 28 44c0-9 6-15 14-15 6 0 10 3 13 9 3-6 8-9 14-9 9 0 15 6 15 15 0 13-18 25-33 32Z"/></svg></span>
          <span className="brand-words"><strong><span>Two</span> Hearts</strong></span>
        </a>
        <nav className="dashboard-nav" aria-label="Main navigation">
          <button className={dashboardPage === 'home' ? 'active' : ''} type="button" onClick={() => setDashboardPage('home')}>⌂ <span>Home</span></button><button className={dashboardPage === 'matches' ? 'active' : ''} type="button" onClick={() => setDashboardPage('matches')}>♧ <span>Matches</span></button><button className={dashboardPage === 'interests' ? 'active' : ''} type="button" onClick={() => setDashboardPage('interests')}>♡ <span>Interests</span></button><button className={dashboardPage === 'messages' ? 'active' : ''} type="button" onClick={() => setDashboardPage('messages')}>▤ <span>Messages</span></button><button className={dashboardPage === 'search' ? 'active' : ''} type="button" onClick={() => setDashboardPage('search')}>⌕ <span>Search</span></button>
          <div className="dashboard-notification-wrap"><button className="dashboard-notification-toggle" type="button" aria-expanded={showNotifications} onClick={() => setShowNotifications(!showNotifications)}>♧ <span>Notification</span><b>4</b></button>{showNotifications && <section className="notification-popover" aria-label="Notifications"><h2>Notifications</h2><div className="notification-filters">{['All', 'Interactions', 'Urgent'].map((filter) => <button className={notificationFilter === filter ? 'selected' : ''} key={filter} type="button" onClick={() => setNotificationFilter(filter)}>{filter}</button>)}</div><div className="notification-list"><h3>Today</h3>{(notificationFilter === 'Urgent' ? [{ name: 'Complete your profile', detail: 'Add a photo and verify your profile to get more responses.', time: 'Now', action: 'Complete profile', icon: '!' }] : notificationFilter === 'Interactions' ? [{ name: 'Kavi', detail: 'has viewed your profile', time: '16hrs', action: 'View profile', icon: 'K' }, { name: 'Koppala Rakesh', detail: 'has viewed your profile', time: '17hrs', action: 'View profile', icon: 'R' }] : [{ name: 'P Jagadeesh and 3 others', detail: 'have viewed your profile', time: '3hrs', action: 'See who viewed', icon: 'P' }, { name: 'Kavi', detail: 'has viewed your profile', time: '16hrs', action: 'View profile', icon: 'K' }, { name: 'Koppala Rakesh', detail: 'has viewed your profile', time: '17hrs', action: 'View profile', icon: 'R' }, { name: 'Complete your profile', detail: 'Add a photo and verify your profile to get more responses.', time: 'Today', action: 'Complete profile', icon: '!' }]).map((notification) => <article className="notification-item" key={notification.name}><span className="notification-avatar">{notification.icon}</span><div><p><strong>{notification.name}</strong> {notification.detail}</p><button type="button" onClick={() => setShowNotifications(false)}>{notification.action}</button></div><time>{notification.time}</time></article>)}</div></section>}</div>
        </nav>
        <div className="dashboard-account-wrap"><button className="dashboard-account" type="button" aria-expanded={showSwitchAccount} onClick={() => { setShowSwitchAccount(!showSwitchAccount); setAccountSwitchMessage('') }}>Switch account <span aria-hidden="true">⌄</span></button>{showSwitchAccount && <section className="switch-account-popover" aria-label="Switch account options"><h2>Switch account</h2><div className="eligible-account"><span className="eligible-account-icon">♧</span><div><small>You are eligible for</small><strong>TechieMatrimony</strong><button type="button" onClick={() => setAccountSwitchMessage('TechieMatrimony activation selected.')}>Activate now</button></div><b>›</b></div><div className="eligible-account"><span className="eligible-account-icon">♧</span><div><small>You are eligible for</small><strong>ScMatrimony</strong><button type="button" onClick={() => setAccountSwitchMessage('ScMatrimony activation selected.')}>Activate now</button></div><b>›</b></div>{accountSwitchMessage && <p role="status">{accountSwitchMessage}</p>}</section>}</div>
        <span className="dashboard-user-name">{dashboardName}</span>
        <div className="dashboard-avatar" aria-label="Account profile">{dashboardName.charAt(0).toUpperCase()}</div>
      </header>
      {dashboardPage === 'search' ? <section className="dashboard-tool-screen"><h1>Search profiles</h1><p>Find matches by name, city, age, or profession.</p><form className="profile-search-form" onSubmit={(event) => event.preventDefault()}><label>Search<input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Name, city, education, or occupation" /></label><label>Age range<select value={searchAge} onChange={(event) => setSearchAge(event.target.value)}><option>Any age</option><option>18-29</option><option>30-34</option><option>35+</option></select></label><label>Occupation<select value={searchOccupation} onChange={(event) => setSearchOccupation(event.target.value)}><option>Any occupation</option><option>Software</option><option>Teacher</option><option>Engineer</option><option>Business</option></select></label><button type="button" onClick={() => { setSearchQuery(''); setSearchAge('Any age'); setSearchOccupation('Any occupation') }}>Clear</button></form><h2>{searchedProfiles.length} profiles found</h2><div className="dashboard-match-grid">{searchedProfiles.map((match) => <article className="dashboard-match-card clickable-profile-card" key={match.name} role="button" tabIndex={0} onClick={() => setSelectedDashboardMatch(match)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedDashboardMatch(match) } }}><img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=500&h=560&q=80`} alt={`${match.name} profile`} /><h3>{match.name}</h3><p>{match.age} Yrs, {match.height} - {match.city}</p><button type="button" onClick={(event) => { event.stopPropagation(); if (!sentInterests.includes(match.name)) setSentInterests([...sentInterests, match.name]) }}>{sentInterests.includes(match.name) ? 'Interest sent' : 'Send interest'}</button></article>)}</div></section> : dashboardPage === 'messages' ? <section className="dashboard-tool-screen"><h1>Messages</h1><div className="messages-workspace"><aside className="message-contacts">{messageThreads.map((thread) => <button className={selectedConversation === thread.name ? 'selected' : ''} type="button" key={thread.name} onClick={() => setSelectedConversation(thread.name)}><span>{thread.name.charAt(0)}</span><strong>{thread.name}</strong><small>{thread.preview}</small></button>)}</aside><section className="message-thread"><header><span>{selectedConversation.charAt(0)}</span><div><strong>{selectedConversation}</strong><small>Two Hearts member</small></div></header><div className="message-history">{messageThreads.find((thread) => thread.name === selectedConversation)?.messages.map((message, index) => <p className={index % 2 ? 'outgoing' : ''} key={`${message}-${index}`}>{message}</p>)}</div><form onSubmit={(event) => { event.preventDefault(); const text = messageDraft.trim(); if (!text) return; setMessageThreads(messageThreads.map((thread) => thread.name === selectedConversation ? { ...thread, preview: text, messages: [...thread.messages, text] } : thread)); setMessageDraft('') }}><input value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder={`Message ${selectedConversation}`} aria-label="Write a message" /><button type="submit" disabled={!messageDraft.trim()}>Send</button></form></section></div></section> : dashboardPage === 'interests' ? <section className="dashboard-tool-screen"><h1>Interests</h1><p>Review interest requests and track the ones you have sent.</p><div className="interests-columns"><section><h2>Received interests</h2>{displaySuggestedMatches.slice(0, 4).map((match) => <article className="interest-card" key={match.name}><img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=150&h=150&q=80`} alt="" /><div><strong>{match.name}</strong><p>{match.age} yrs - {match.city} - would like to connect with you.</p>{interestStatuses[match.name] ? <span className="interest-status">{interestStatuses[match.name]}</span> : <div className="interest-actions"><button type="button" onClick={() => setInterestStatuses({ ...interestStatuses, [match.name]: 'Accepted' })}>Accept</button><button type="button" onClick={() => setInterestStatuses({ ...interestStatuses, [match.name]: 'Declined' })}>Decline</button></div>}</div></article>)}</section><section><h2>Sent interests</h2>{sentInterests.length ? sentInterests.map((name) => <article className="sent-interest-card" key={name}><span>{name.charAt(0)}</span><div><strong>{name}</strong><p>Your interest has been sent.</p></div><small>Pending</small></article>) : <p className="empty-interests">You haven't sent any interests yet. Explore matches to get started.</p>}</section></div></section> : dashboardPage === 'matches' ? <div className="matches-screen">
        <div className="dashboard-tier"><button className="selected" type="button">Regular</button><button type="button">PRIME <i /></button></div>
        <div className="match-results-layout">
          <aside className="match-category-panel"><h2>All Matches</h2>{['Your Matches', 'Shortlisted by you', 'Viewed you', 'Shortlisted you'].map((category, index) => <button className={matchCategory === category ? 'selected' : ''} type="button" key={category} onClick={() => setMatchCategory(category)}><span>{['▣', '★', '◉', '♙'][index]}</span><span><strong>{category}</strong><small>{['View all the profiles that match your preferences', 'Matches you have shortlisted', 'Matches who have viewed your profile', 'Members who shortlisted your profile'][index]}</small></span><b>›</b></button>)}</aside>
          <section className="match-results-main"><h1>{matchCategory === 'Your Matches' ? '354 Matches' : `${matchingProfiles.length} Matches`} based on your <a href="#preferences">preferences</a></h1>
            <div className="match-toolbar"><button type="button" onClick={() => setShowMatchFilters(!showMatchFilters)}>☷ &nbsp; Filter</button><label>Sort by<select value={matchSort} onChange={(event) => setMatchSort(event.target.value)}><option>Recommended</option><option>Age: low to high</option><option>Age: high to low</option></select></label><div className="match-filter-chips">{['Newly joined', 'Not seen', 'Profiles with photo', 'Matches with horoscope'].map((filter) => <button className={activeMatchFilters.includes(filter) ? 'active' : ''} type="button" key={filter} onClick={() => setActiveMatchFilters(activeMatchFilters.includes(filter) ? activeMatchFilters.filter((item) => item !== filter) : [...activeMatchFilters, filter])}>{filter}</button>)}</div></div>
            {showMatchFilters && <div className="match-filter-panel"><strong>Refine matches</strong><label>Age range <select defaultValue="Any"><option>Any</option><option>18–25</option><option>26–30</option><option>31–35</option><option>36+</option></select></label><label>Height <select defaultValue="Any"><option>Any</option><option>Below 5'4&quot;</option><option>5'4&quot;–5'8&quot;</option><option>Above 5'8&quot;</option></select></label><button type="button" onClick={() => setShowMatchFilters(false)}>Apply filters</button></div>}
            <div className="match-result-list">{matchingProfiles.map((match, index) => <article className="match-result-card" key={match.name}><div className="match-result-photo"><img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=600&h=700&q=85`} alt={`${match.name} profile`} /><button type="button" onClick={() => setShortlistedMatches(shortlistedMatches.includes(match.name) ? shortlistedMatches.filter((name) => name !== match.name) : [...shortlistedMatches, match.name])}>{shortlistedMatches.includes(match.name) ? '★ Shortlisted' : '♧ Shortlist'}</button><small>▧ {index % 3 + 1} photos</small></div><div className="match-result-info"><div className="match-result-icons"><span>✓ Verified</span><b>♧ &nbsp; ☎</b></div><h2>{match.name}</h2><p className="match-profile-id">TH{String(11229778 + index).slice(0, 7)} | Last seen few hours ago</p><p>{match.age} yrs <i /> {match.height} <i /> Adi Andhra <i /> {match.education} <i /> {match.work} <i /> {match.income} per annum <i /> {match.city}</p><div className="match-result-actions"><button className="dont-show" type="button" onClick={() => setHiddenMatches([...hiddenMatches, match.name])}>× &nbsp; Don't Show</button><button className="send-interest" type="button" disabled={sentInterests.includes(match.name)} onClick={() => setSentInterests([...sentInterests, match.name])}>{sentInterests.includes(match.name) ? '✓ Interest Sent' : '♡ Send Interest'}</button></div></div></article>)}</div>
          </section>
        </div>
      </div> : <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div className="dashboard-profile-card">
            <div className="dashboard-profile-avatar">{dashboardName.charAt(0).toUpperCase()}</div>
            <h1>{dashboardName}</h1>
            <p>Two Hearts Member</p>
            <strong>{loggedInAccount?.phone || 'Profile ID: TH0001'}</strong>
            <span className="dashboard-membership">Free member</span>
          </div>
          <div className="dashboard-upgrade"><strong>Upgrade membership to connect with matches</strong><button type="button">Upgrade now</button></div>
          <button className="dashboard-side-switch" type="button" onClick={() => { setShowSwitchAccount(!showSwitchAccount); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Switch account <span>⌄</span></button>
          <nav className="dashboard-side-nav" aria-label="Profile options"><button type="button" onClick={() => { setProfileDraft({ name: loggedInAccount?.name || '', phone: loggedInAccount?.phone || '', profileFor: loggedInAccount?.profileFor || '', gender: loggedInAccount?.gender || '' }); setDashboardAction('editProfile'); setDashboardActionMessage('') }}>♙ &nbsp; Edit profile</button><button type="button" onClick={() => { setPreferencesDraft(dashboardProfileData.preferences || { ageRange: '25–35', height: 'Any', education: 'Any', location: 'Any' }); setDashboardAction('preferences'); setDashboardActionMessage('') }}>☷ &nbsp; Edit preferences</button><button type="button" onClick={() => { setVerificationMethod(dashboardProfileData.verification || ''); setDashboardAction('verify'); setDashboardActionMessage('') }}>▣ &nbsp; Verify your profile</button><button type="button" onClick={() => { setSettingsDraft(dashboardProfileData.settings || { emailNotifications: true, profileVisibility: true }); setDashboardAction('settings'); setDashboardActionMessage('') }}>⚙ &nbsp; Settings</button><button type="button" onClick={() => { setDashboardAction('help'); setDashboardActionMessage('') }}>? &nbsp; Help</button></nav>
        </aside>
        <section className="dashboard-main" id="dashboard-home">
          <h1 className="dashboard-greeting">Welcome, {dashboardName}</h1>
          <div className="dashboard-tier"><button className="selected" type="button">Regular</button><button type="button">PRIME <i /></button></div>
          <section className="complete-profile" aria-label="Profile completion">
            <div className="complete-heading"><div><h2>Complete Your Profile</h2><p>Profile completeness score <strong>{profileCompletion}%</strong></p></div><div className="completion-track"><span style={{ width: `${profileCompletion}%` }} /></div></div>
            <div className="profile-actions"><button type="button" onClick={() => { setDashboardAction('photo'); setDashboardPhotoDraft(dashboardProfileData.photo || ''); setDashboardActionMessage('') }}><span className="action-icon green">▣</span><strong>{dashboardProfileData.photo ? 'Photo Added' : 'Add Photo(s)'}</strong></button><button type="button" onClick={() => { setDashboardAction('verify'); setVerificationMethod(dashboardProfileData.verification || ''); setDashboardActionMessage('') }}><span className="action-icon blue">✓</span><strong>{dashboardProfileData.verification ? 'Verification Requested' : 'Verify Profile'}</strong></button><button type="button" onClick={() => { setDashboardAction('horoscope'); setHoroscopeDraft(dashboardProfileData.horoscope || { rasi: '', nakshatra: '', birthTime: '', birthPlace: '' }); setDashboardActionMessage('') }}><span className="action-icon purple">✦</span><strong>{dashboardProfileData.horoscope?.rasi ? 'Horoscope Added' : 'Add Horoscope'}</strong></button></div>
          </section>
          <section className="recommendations" id="dashboard-matches">
            <div className="recommendation-heading"><div><h2>Daily Recommendations</h2><p>Recommended matches for today</p></div><span className="recommendation-timer">Time left to view<br /><strong>06h:41m:30s</strong></span></div>
            <div className="dashboard-match-grid">{displaySuggestedMatches.slice(0, 5).map((match) => <article className="dashboard-match-card clickable-profile-card" key={match.name} role="button" tabIndex={0} onClick={() => setSelectedDashboardMatch(match)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedDashboardMatch(match) } }}><img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=500&h=560&q=80`} alt={`${match.name} profile`} /><h3>{match.name}</h3><p>{match.age} Yrs, {match.height}</p></article>)}</div>
            <a className="dashboard-view-all" href="#all-matches">View all <span aria-hidden="true">›</span></a>
          </section>
          <section className="all-matches" id="all-matches"><h2>All Matches ({displaySuggestedMatches.length})</h2><p>Members who match your partner preferences</p><div className="dashboard-match-grid">{displaySuggestedMatches.slice(5).map((match) => <article className="dashboard-match-card clickable-profile-card" key={match.name} role="button" tabIndex={0} onClick={() => setSelectedDashboardMatch(match)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedDashboardMatch(match) } }}><img src={`https://images.unsplash.com/${match.image}?auto=format&fit=crop&w=500&h=560&q=80`} alt={`${match.name} profile`} /><h3>{match.name}</h3><p>{match.age} Yrs, {match.height}</p></article>)}</div></section>
        </section>
      </div>}
      {selectedDashboardMatch && <div className="dashboard-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedDashboardMatch(null) }}><section className="dashboard-action-modal dashboard-match-detail-modal" role="dialog" aria-modal="true" aria-labelledby="match-detail-title"><button className="dashboard-modal-close" type="button" aria-label="Close profile details" onClick={() => setSelectedDashboardMatch(null)}>?</button><img src={`https://images.unsplash.com/${selectedDashboardMatch.image}?auto=format&fit=crop&w=700&h=800&q=85`} alt={`${selectedDashboardMatch.name} profile`} /><div><h2 id="match-detail-title">{selectedDashboardMatch.name}</h2><p>{selectedDashboardMatch.age} years ? {selectedDashboardMatch.height}</p><dl><div><dt>Education</dt><dd>{selectedDashboardMatch.education}</dd></div><div><dt>Occupation</dt><dd>{selectedDashboardMatch.work}</dd></div><div><dt>Annual income</dt><dd>{selectedDashboardMatch.income} per annum</dd></div><div><dt>City</dt><dd>{selectedDashboardMatch.city}</dd></div><div><dt>Community</dt><dd>Adi Andhra</dd></div></dl><button className="dashboard-modal-primary" type="button" disabled={sentInterests.includes(selectedDashboardMatch.name)} onClick={() => { setSentInterests([...sentInterests, selectedDashboardMatch.name]); setSelectedDashboardMatch(null) }}>{sentInterests.includes(selectedDashboardMatch.name) ? 'Interest already sent' : 'Send interest'}</button></div></section></div>}
      {dashboardAction && <div className="dashboard-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDashboardAction('') }}><section className="dashboard-action-modal" role="dialog" aria-modal="true" aria-labelledby="dashboard-action-title"><button className="dashboard-modal-close" type="button" aria-label="Close" onClick={() => setDashboardAction('')}>×</button>
        {dashboardAction === 'editProfile' ? <><h2 id="dashboard-action-title">Edit profile</h2><p>Review and update the information from all four profile steps.</p><div className="profile-edit-tabs">{[1, 2, 3, 4].map((step) => <button className={profileEditStep === step ? 'selected' : ''} type="button" key={step} onClick={() => { setProfileEditStep(step); setDashboardActionMessage('') }}>Step {step}</button>)}</div><form className="dashboard-edit-form profile-edit-form" onSubmit={(event) => { event.preventDefault(); saveDashboardProfileData({ details: profileEditDraft }); setDashboardActionMessage(profileEditStep === 4 ? 'All profile details have been saved.' : 'Step details saved.'); if (profileEditStep < 4) setProfileEditStep(profileEditStep + 1); else { setDashboardActionMessage(''); setDashboardAction('') } }}>
          {profileEditStep === 1 ? <><h3>Basic details</h3><div className="profile-dob-grid"><label>Day<select value={profileEditDraft.birthDay} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, birthDay: event.target.value })}>{Array.from({ length: 31 }, (_, index) => { const day = String(index + 1).padStart(2, '0'); return <option key={day}>{day}</option> })}</select></label><label>Month<select value={profileEditDraft.birthMonth} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, birthMonth: event.target.value })}>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => <option key={month}>{month}</option>)}</select></label><label>Year<select value={profileEditDraft.birthYear} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, birthYear: event.target.value })}>{Array.from({ length: 87 }, (_, index) => { const year = String(2008 - index); return <option key={year}>{year}</option> })}</select></label></div><label>Mother tongue<select value={profileEditDraft.motherTongue} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, motherTongue: event.target.value })}>{['Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Hindi', 'English', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Other'].map((language) => <option key={language}>{language}</option>)}</select></label></> : profileEditStep === 2 ? <><h3>Personal and religious details</h3><label>Height<select value={profileEditDraft.height} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, height: event.target.value })} required><option value="">Select height</option>{Array.from({ length: 25 }, (_, index) => { const inches = index + 48; const height = Math.floor(inches / 12) + "' " + inches % 12 + '"'; return <option key={height}>{height}</option> })}</select></label><label>Physical status<select value={profileEditDraft.physicalStatus} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, physicalStatus: event.target.value })}><option>Normal</option><option>Physically challenged</option></select></label><label>Marital status<select value={profileEditDraft.maritalStatus} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, maritalStatus: event.target.value })}><option value="">Select marital status</option>{['Never married', 'Widow', 'Awaiting divorce', 'Divorced'].map((status) => <option key={status}>{status}</option>)}</select></label><label>Religion<select value={profileEditDraft.religion} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, religion: event.target.value })} required><option value="">Select religion</option>{['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'].map((religion) => <option key={religion}>{religion}</option>)}</select></label></> : profileEditStep === 3 ? <><h3>Location and professional details</h3><label>Resident country<select value={profileEditDraft.country} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, country: event.target.value })} required><option value="">Select country</option>{['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Other'].map((country) => <option key={country}>{country}</option>)}</select></label><label>Education<select value={profileEditDraft.education} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, education: event.target.value })} required><option value="">Select education</option>{['High school', 'Diploma', 'Bachelor degree', 'Master degree', 'Doctorate', 'Professional degree', 'Other'].map((education) => <option key={education}>{education}</option>)}</select></label><label>Employment type<select value={profileEditDraft.employment} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, employment: event.target.value })} required><option value="">Select employment type</option>{['Private company', 'Government / Public sector', 'Business / Self employed', 'Defence', 'Not working', 'Other'].map((employment) => <option key={employment}>{employment}</option>)}</select></label><label>Occupation<select value={profileEditDraft.occupation} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, occupation: event.target.value })} required><option value="">Select occupation</option>{['Software professional', 'Doctor', 'Teacher', 'Engineer', 'Accountant', 'Business owner', 'Civil services', 'Other'].map((occupation) => <option key={occupation}>{occupation}</option>)}</select></label><label>Income currency<select value={profileEditDraft.incomeCurrency} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, incomeCurrency: event.target.value })}>{['INR - India', 'USD - United States', 'GBP - United Kingdom', 'CAD - Canada', 'AUD - Australia', 'AED - UAE'].map((currency) => <option key={currency}>{currency}</option>)}</select></label><label>Annual income (optional)<select value={profileEditDraft.income} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, income: event.target.value })}><option value="">Not specified</option>{['Under ?1 lakh', '?1?2 lakhs', '?2?5 lakhs', '?5?10 lakhs', '?10?20 lakhs', 'Above ?20 lakhs', 'Not specified'].map((income) => <option key={income}>{income}</option>)}</select></label></> : <><h3>Family details</h3><label>Family status<select value={profileEditDraft.familyStatus} onChange={(event) => setProfileEditDraft({ ...profileEditDraft, familyStatus: event.target.value })} required><option value="">Select family status</option>{['Middle class', 'Upper middle class', 'Rich / Affluent (Elite)'].map((status) => <option key={status}>{status}</option>)}</select></label></>}
          <div className="profile-edit-actions"><button type="button" disabled={profileEditStep === 1} onClick={() => { setProfileEditStep(profileEditStep - 1); setDashboardActionMessage('') }}>Previous</button><button className="dashboard-modal-primary" type="submit">{profileEditStep === 4 ? 'Save all details' : 'Save and continue'}</button></div></form></> : dashboardAction === 'preferences' ? <><h2 id="dashboard-action-title">Edit preferences</h2><p>Choose the match preferences used for recommendations.</p><form className="dashboard-edit-form" onSubmit={(event) => { event.preventDefault(); saveDashboardProfileData({ preferences: preferencesDraft }); setDashboardActionMessage(''); setDashboardAction('') }}><label>Preferred age range<select value={preferencesDraft.ageRange} onChange={(event) => setPreferencesDraft({ ...preferencesDraft, ageRange: event.target.value })}><option>18?24</option><option>25?35</option><option>30?40</option><option>35?45</option></select></label><label>Height<select value={preferencesDraft.height} onChange={(event) => setPreferencesDraft({ ...preferencesDraft, height: event.target.value })}><option>Any</option><option>Below 5'4&quot;</option><option>5'4&quot;?5'8&quot;</option><option>Above 5'8&quot;</option></select></label><label>Education<select value={preferencesDraft.education} onChange={(event) => setPreferencesDraft({ ...preferencesDraft, education: event.target.value })}><option>Any</option><option>Bachelor degree</option><option>Master degree</option><option>Professional degree</option></select></label><label>Preferred location<input value={preferencesDraft.location} onChange={(event) => setPreferencesDraft({ ...preferencesDraft, location: event.target.value })} placeholder="Any location" /></label><button className="dashboard-modal-primary" type="submit">Save preferences</button></form></> : dashboardAction === 'settings' ? <><h2 id="dashboard-action-title">Settings</h2><p>Manage your account preferences.</p><form className="dashboard-settings-form" onSubmit={(event) => { event.preventDefault(); saveDashboardProfileData({ settings: settingsDraft }); setDashboardActionMessage('Settings have been saved.') }}><label><input type="checkbox" checked={settingsDraft.emailNotifications} onChange={(event) => setSettingsDraft({ ...settingsDraft, emailNotifications: event.target.checked })} /> Email notifications</label><label><input type="checkbox" checked={settingsDraft.profileVisibility} onChange={(event) => setSettingsDraft({ ...settingsDraft, profileVisibility: event.target.checked })} /> Show my profile to matches</label><button className="dashboard-modal-primary" type="submit">Save settings</button></form></> : dashboardAction === 'help' ? <><h2 id="dashboard-action-title">Help &amp; support</h2><p>Find help with your profile, account, or matches.</p><div className="dashboard-help-content"><strong>Need help?</strong><p>Contact support at <a href="mailto:support@twohearts.example">support@twohearts.example</a>.</p><details><summary>How do I update my profile?</summary><p>Choose Edit profile from the sidebar, update your details, and save.</p></details><details><summary>How do I add a photo?</summary><p>Choose Add Photo(s) in Complete Your Profile and upload a clear image.</p></details></div></> : dashboardAction === 'photo' ? <><h2 id="dashboard-action-title">Add profile photo</h2><p>Choose a clear photo to help matches recognize your profile.</p>{dashboardPhotoDraft && <img className="dashboard-photo-preview" src={dashboardPhotoDraft} alt="Profile preview" />}<label className="dashboard-file-picker">{dashboardPhotoDraft ? 'Change photo' : 'Choose photo'}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { setDashboardPhotoDraft(String(reader.result)); setDashboardActionMessage('') }; reader.readAsDataURL(file) }} /></label><button className="dashboard-modal-primary" type="button" onClick={() => { if (!dashboardPhotoDraft) { setDashboardActionMessage('Choose a photo before saving.'); return } saveDashboardProfileData({ photo: dashboardPhotoDraft }); setDashboardActionMessage('Your profile photo has been saved.') }}>Save photo</button></> : dashboardAction === 'verify' ? <><h2 id="dashboard-action-title">Verify your profile</h2><p>Choose how you would like to request profile verification.</p><div className="verification-methods"><button className={verificationMethod === 'phone' ? 'selected' : ''} type="button" onClick={() => setVerificationMethod('phone')}><strong>Verify by phone</strong><small>Request a call to your registered number</small></button><button className={verificationMethod === 'selfie' ? 'selected' : ''} type="button" onClick={() => setVerificationMethod('selfie')}><strong>Verify with selfie</strong><small>Submit a selfie for profile review</small></button></div><button className="dashboard-modal-primary" type="button" onClick={() => { if (!verificationMethod) { setDashboardActionMessage('Select a verification method first.'); return } saveDashboardProfileData({ verification: verificationMethod }); setDashboardActionMessage('Your verification request has been saved.') }}>{dashboardProfileData.verification ? 'Update request' : 'Request verification'}</button></> : <><h2 id="dashboard-action-title">Add horoscope details</h2><p>Enter the birth details used for horoscope matching.</p><form className="horoscope-form" onSubmit={(event) => { event.preventDefault(); saveDashboardProfileData({ horoscope: horoscopeDraft }); setDashboardActionMessage('Your horoscope details have been saved.') }}><label>Rasi<select value={horoscopeDraft.rasi} onChange={(event) => setHoroscopeDraft({ ...horoscopeDraft, rasi: event.target.value })} required><option value="">Select Rasi</option>{['Mesha', 'Vrishabha', 'Mithuna', 'Kataka', 'Simha', 'Kanya', 'Tula', 'Vrischika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'].map((rasi) => <option key={rasi}>{rasi}</option>)}</select></label><label>Nakshatra<input value={horoscopeDraft.nakshatra} onChange={(event) => setHoroscopeDraft({ ...horoscopeDraft, nakshatra: event.target.value })} placeholder="Enter Nakshatra" required /></label><label>Birth time<input type="time" value={horoscopeDraft.birthTime} onChange={(event) => setHoroscopeDraft({ ...horoscopeDraft, birthTime: event.target.value })} /></label><label>Birth place<input value={horoscopeDraft.birthPlace} onChange={(event) => setHoroscopeDraft({ ...horoscopeDraft, birthPlace: event.target.value })} placeholder="Enter birth place" /></label><button className="dashboard-modal-primary" type="submit">Save horoscope</button></form></>}
        {dashboardActionMessage && <p className="dashboard-action-message" role="status">{dashboardActionMessage}</p>}
      </section></div>}
    </main>
  }

  if (showAddPhoto) {
    return <main className="basic-details-page photo-onboarding-page">
      <header className="details-header">
        <a className="matrimony-brand" href="#home" aria-label="Two Hearts home">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><path className="brand-heart-outer" d="M50 89C42 80 10 57 10 34 10 18 22 8 37 8c7 0 12 4 16 11 4-7 10-11 18-11 15 0 25 11 25 26 0 23-31 46-46 55Z"/><path className="brand-heart-inner" d="M51 76C45 69 28 57 28 44c0-9 6-15 14-15 6 0 10 3 13 9 3-6 8-9 14-9 9 0 15 6 15 15 0 13-18 25-33 32Z"/></svg></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>Two</span> Hearts</strong></span>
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
            <button className="verify-option" type="button" onClick={() => { setVerificationMessage(''); setShowSelfieUpload(true) }}><span className="verify-option-icon selfie-icon" aria-hidden="true">▣</span><span><strong>{profileCreatedFor === 'Myself' ? 'Verify with a selfie' : `Ask ${profileSubject} to verify via selfie`}</strong><small>{profileCreatedFor === 'Myself' ? 'Verify the profile instantly with a selfie' : `Request ${profileSubject} to verify the profile instantly with a selfie`}</small></span><b aria-hidden="true">›</b></button>
            {verificationMessage && <p className="verification-message" role="status">{verificationMessage}</p>}
          </div>
        </div>
      </section> : showMatches ? <section className="matches-content">
        <div className="matches-title-row"><div><h1>Best <span>matches</span> based on your preferences!</h1><p>Send interest and connect with them to speed up your partner search.</p></div><button type="button" onClick={() => setShowVerifyProfile(true)}>Skip for now <span aria-hidden="true">›</span></button></div>
        <div className="matches-panel">
          <div className="matches-list">{displaySuggestedMatches.map((match, index) => <article className="match-card" key={match.name}>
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
            <h2>Add {profilePossessive.toLowerCase()} photo for better responses</h2>
            <h3>Benefits of adding photo</h3>
            <p className="photo-benefit"><span aria-hidden="true">♧</span> 90% members prefer to contact only profiles with photo</p>
            <p className="photo-benefit"><span aria-hidden="true">♧</span> 10 times more responses</p>
            <h3 className="photo-preference">Members prefer viewing profiles with photos</h3>
          </div>
          <div className="photo-upload-area">
            <div className="photo-upload-icon" aria-hidden="true">＋</div>
            <h2>{photoPreview ? 'Photo selected' : 'Add a profile photo'}</h2>
            <p>Choose a clear, recent photo to help people get to know your profile.</p>
            <label className="photo-upload-button">{photoPreview ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setPhotoPreview(URL.createObjectURL(file)); setPhotoGenderConfirmed(false); setPhotoGenderError('') } }} /></label>
            {photoGender ? <p className="photo-gender-note">Profile gender: <strong>{photoGender}</strong></p> : <label className="photo-gender-select">Profile gender<select value={photoGender} onChange={(event) => { setPhotoGender(event.target.value); setPhotoGenderConfirmed(false); setPhotoGenderError('') }}><option value="">Select gender</option><option value="Female">Female</option><option value="Male">Male</option></select></label>}
            {photoPreview && <label className="photo-gender-confirm"><input type="checkbox" checked={photoGenderConfirmed} onChange={(event) => { setPhotoGenderConfirmed(event.target.checked); setPhotoGenderError('') }} /><span>I confirm this photo matches the selected profile gender.</span></label>}
            {photoGenderError && <p className="photo-gender-error" role="alert">{photoGenderError}</p>}
            <small>JPG or PNG · Max 10 MB</small>
            <button className="photo-continue" type="button" onClick={() => { if (photoPreview && !photoGender) { setPhotoGenderError('Please select the profile gender before continuing.'); return } if (photoPreview && !photoGenderConfirmed) { setPhotoGenderError('Please confirm that the photo matches the selected profile gender.'); return } setShowMatches(true) }}>{photoPreview ? 'Continue' : 'Skip photo and continue'} <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>}
    </main>
  }

  if (showBasicDetails) {
    return <main className="basic-details-page">
      <header className="details-header">
        <a className="matrimony-brand" href="#home" aria-label="Two Hearts home">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><path className="brand-heart-outer" d="M50 89C42 80 10 57 10 34 10 18 22 8 37 8c7 0 12 4 16 11 4-7 10-11 18-11 15 0 25 11 25 26 0 23-31 46-46 55Z"/><path className="brand-heart-inner" d="M51 76C45 69 28 57 28 44c0-9 6-15 14-15 6 0 10 3 13 9 3-6 8-9 14-9 9 0 15 6 15 15 0 13-18 25-33 32Z"/></svg></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>Two</span> Hearts</strong></span>
        </a>
        <p>Need help? Call <strong>☎ &nbsp;+91 7550022982</strong></p>
      </header>
      <section className="details-content">
        <div className="details-step"><button type="button" aria-label={detailsStep === 1 ? 'Back to login' : 'Go to previous step'} onClick={() => { if (detailsStep === 1) setShowBasicDetails(false); else { setDetailsStep(detailsStep - 1); setDetailsSaved(false) } }}>←</button><strong>{detailsStep === 1 ? 'Basic Details' : detailsStep === 2 ? 'Personal and Religious Details' : detailsStep === 3 ? 'Location and Professional Details' : 'Additional Details'}</strong><span>Step {detailsStep}/4</span></div>
        {detailsStep === 1 ? <form className="details-card" onChange={(event) => saveOnboardingDetails(Object.fromEntries(new FormData(event.currentTarget)))} onSubmit={(event) => { event.preventDefault(); saveOnboardingDetails(Object.fromEntries(new FormData(event.currentTarget))); setDetailsStep(2) }}>
          <div className="details-fields">
            <h1>{profileCreatedFor ? `Date of birth for ${profileSubject}` : 'Date of birth'}</h1>
            <div className="birth-date-fields">
              <select aria-label="Day" name="birthDay" defaultValue="02" required>{Array.from({ length: 31 }, (_, index) => { const day = String(index + 1).padStart(2, '0'); return <option key={day}>{day}</option> })}</select>
              <select aria-label="Month" name="birthMonth" defaultValue="Apr" required>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => <option key={month}>{month}</option>)}</select>
              <select aria-label="Year" name="birthYear" defaultValue="1999" required>{Array.from({ length: 87 }, (_, index) => { const year = String(2008 - index); return <option key={year}>{year}</option> })}</select>
            </div>
            <label className="tongue-label" htmlFor="mother-tongue">{profileCreatedFor ? `${profilePossessive} Mother Tongue` : 'Mother Tongue'}</label>
            <select className="mother-tongue" id="mother-tongue" name="motherTongue" defaultValue="Telugu" required>
              {['Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Hindi', 'English', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Other'].map((language) => <option key={language}>{language}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : detailsStep === 2 ? <form className="details-card personal-card" onChange={(event) => saveOnboardingDetails({ ...Object.fromEntries(new FormData(event.currentTarget)), physicalStatus, maritalStatus })} onSubmit={(event) => { event.preventDefault(); saveOnboardingDetails({ ...Object.fromEntries(new FormData(event.currentTarget)), physicalStatus, maritalStatus }); setDetailsStep(3); setDetailsSaved(false) }}>
          <div className="details-fields personal-fields">
            <h1>Personal Details</h1>
            <label className="personal-label" htmlFor="height">Height</label>
            <select id="height" name="height" className="wide-detail-select" defaultValue="" required>
              <option value="" disabled>Select {profilePossessive.toLowerCase()} height</option>
              {Array.from({ length: 25 }, (_, index) => { const inches = index + 48; return <option key={inches}>{`${Math.floor(inches / 12)}' ${inches % 12}"`}</option> })}
            </select>
            <fieldset className="choice-group">
              <legend>{profilePossessive} physical status</legend>
              <div className="choice-pills">
                {['Normal', 'Physically challenged'].map((status) => <button className={physicalStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => { setPhysicalStatus(status); saveOnboardingDetails({ physicalStatus: status }) }}>{status}</button>)}
              </div>
            </fieldset>
            <fieldset className="choice-group marital-group">
              <legend>{profilePossessive} marital status</legend>
              <div className="choice-pills marital-pills">
                {['Never married', 'Widow', 'Awaiting divorce', 'Divorced'].map((status) => <button className={maritalStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => { setMaritalStatus(status); saveOnboardingDetails({ maritalStatus: status }) }}>{status}</button>)}
              </div>
            </fieldset>
            <label className="personal-label religion-label" htmlFor="religion">Religion</label>
            <select id="religion" name="religion" className="wide-detail-select" defaultValue="" required>
              <option value="" disabled>Select religion</option>
              {['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Other'].map((religion) => <option key={religion}>{religion}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : detailsStep === 3 ? <form className="details-card personal-card professional-card" onChange={(event) => saveOnboardingDetails(Object.fromEntries(new FormData(event.currentTarget)))} onSubmit={(event) => { event.preventDefault(); saveOnboardingDetails(Object.fromEntries(new FormData(event.currentTarget))); setDetailsStep(4); setDetailsSaved(false) }}>
          <div className="details-fields personal-fields">
            <h1>Location Details</h1>
            <select className="wide-detail-select" name="country" aria-label="Resident country" defaultValue="" required>
              <option value="" disabled>Select {profilePossessive.toLowerCase()} resident country</option>
              {['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates', 'Singapore', 'Other'].map((country) => <option key={country}>{country}</option>)}
            </select>
            <h2 className="professional-heading">Professional Details</h2>
            <select className="wide-detail-select" name="education" aria-label="Education details" defaultValue="" required>
              <option value="" disabled>Select {profilePossessive.toLowerCase()} education details</option>
              {['High school', 'Diploma', 'Bachelor degree', 'Master degree', 'Doctorate', 'Professional degree', 'Other'].map((education) => <option key={education}>{education}</option>)}
            </select>
            <select className="wide-detail-select" name="employment" aria-label="Employment type" defaultValue="" required>
              <option value="" disabled>Select {profilePossessive.toLowerCase()} employment type</option>
              {['Private company', 'Government / Public sector', 'Business / Self employed', 'Defence', 'Not working', 'Other'].map((employment) => <option key={employment}>{employment}</option>)}
            </select>
            <select className="wide-detail-select" name="occupation" aria-label="Occupation" defaultValue="" required>
              <option value="" disabled>Select {profilePossessive.toLowerCase()} occupation</option>
              {['Software professional', 'Doctor', 'Teacher', 'Engineer', 'Accountant', 'Business owner', 'Civil services', 'Other'].map((occupation) => <option key={occupation}>{occupation}</option>)}
            </select>
            <h2 className="professional-heading income-heading">Annual Income</h2>
            <label className="tongue-label income-label" htmlFor="income-currency">{profilePossessive} Annual Income Currency (Optional)</label>
            <select className="mother-tongue" id="income-currency" name="incomeCurrency" defaultValue="INR - India">
              {['INR - India', 'USD - United States', 'GBP - United Kingdom', 'CAD - Canada', 'AUD - Australia', 'AED - UAE'].map((currency) => <option key={currency}>{currency}</option>)}
            </select>
            <select className="wide-detail-select income-select" name="income" aria-label="Annual income (optional)" defaultValue="">
              <option value="">Select {profilePossessive.toLowerCase()} annual income (Optional)</option>
              {['Under ₹1 lakh', '₹1–2 lakhs', '₹2–5 lakhs', '₹5–10 lakhs', '₹10–20 lakhs', 'Above ₹20 lakhs', 'Not specified'].map((income) => <option key={income}>{income}</option>)}
            </select>
            <button className="details-next" type="submit">Next</button>
          </div>
        </form> : <form className="details-card additional-card" onChange={() => { if (familyStatus) saveOnboardingDetails({ familyStatus }) }} onSubmit={(event) => { event.preventDefault(); if (!familyStatus) { setFamilyStatusError(true); return } setFamilyStatusError(false); saveOnboardingDetails({ familyStatus }); setDetailsSaved(true); setShowAddPhoto(true) }}>
          <div className="details-fields additional-fields">
            <h1>Select family status</h1>
            <div className="choice-pills family-pills">
              {['Middle class', 'Upper middle class', 'Rich / Affluent (Elite)'].map((status) => <button className={familyStatus === status ? 'choice-pill selected' : 'choice-pill'} key={status} type="button" onClick={() => { setFamilyStatus(status); saveOnboardingDetails({ familyStatus: status }); setFamilyStatusError(false); setDetailsSaved(false) }}>{status}</button>)}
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
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 100 100"><path className="brand-heart-outer" d="M50 89C42 80 10 57 10 34 10 18 22 8 37 8c7 0 12 4 16 11 4-7 10-11 18-11 15 0 25 11 25 26 0 23-31 46-46 55Z"/><path className="brand-heart-inner" d="M51 76C45 69 28 57 28 44c0-9 6-15 14-15 6 0 10 3 13 9 3-6 8-9 14-9 9 0 15 6 15 15 0 13-18 25-33 32Z"/></svg></span>
          <span className="brand-words"><small>From Matrimony.com Group</small><strong><span>Two</span> Hearts</strong></span>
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
            <form noValidate onSubmit={submitForm}>
              {isLogin ? <>
                <input aria-label="Gmail or phone number" name="loginId" type="text" placeholder="Gmail or phone number" autoComplete="username" onChange={() => setMessage('')} required />
                <input aria-label="Password" name="password" type="password" placeholder="Enter your password" autoComplete="current-password" onChange={() => setMessage('')} required />
              </> : <>
                <select aria-label="Profile created for" name="profileFor" value={profileCreatedFor} onChange={(event) => { const selectedProfile = event.target.value; setProfileCreatedFor(selectedProfile); setPhotoGender(getKnownGender(selectedProfile)); setMessage(''); localStorage.setItem('twohearts-profile-for', selectedProfile) }} required>
                  <option value="" disabled>Profile created for</option>
                  <option>Myself</option><option>My son</option><option>My daughter</option><option>My brother</option><option>My sister</option><option>My friend</option><option>My relative</option>
                </select>
                {['Myself', 'My friend', 'My relative'].includes(profileCreatedFor) && <label className="registration-gender-field">Profile gender<select aria-label="Profile gender" name="gender" value={photoGender} onChange={(event) => setPhotoGender(event.target.value)} required><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option></select></label>}
                <input aria-label="Name" type="text" placeholder="Enter the name" autoComplete="name" required />
                <div className="phone-row"><select aria-label="Country calling code" name="countryCode" defaultValue="+91"><option>+91</option><option>+1</option><option>+44</option><option>+61</option></select><input aria-label="Phone number" name="phone" type="tel" placeholder="Enter Number" autoComplete="tel" required /></div>
                <input aria-label="Gmail address" name="email" type="email" placeholder="Enter your Gmail address" autoComplete="email" required />
                <input aria-label="Password" name="password" type="password" placeholder="Create a password" autoComplete="new-password" required />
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
