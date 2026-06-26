document.addEventListener("DOMContentLoaded", () => {
    // Navigation elements
    const joinBtn = document.getElementById('joinBtn');
    const googleAuthBtn = document.getElementById('googleAuthBtn');
    const phoneGroup = document.getElementById('phoneGroup');
    const emailGroup = document.getElementById('emailGroup');
    const dynamicFieldsArea = document.getElementById('dynamicFieldsArea');
    const nameFieldGroup = document.getElementById('nameFieldGroup');
    const studentNameInput = document.getElementById('studentName');
    const passwordLabel = document.getElementById('passwordLabel');
    const userPasswordInput = document.getElementById('userPassword');
    const formTitle = document.getElementById('formTitle');
    const authForm = document.getElementById('authForm');
    const actionBtn = document.getElementById('actionBtn');
    const welcomeGreeting = document.getElementById('welcomeGreeting');

    // Screen views
    const landingScreen = document.getElementById('landing-screen');
    const authScreen = document.getElementById('auth-screen');
    const dashboardScreen = document.getElementById('dashboard-screen');

    // Section views
    const navHome = document.getElementById('navHome');
    const navMatches = document.getElementById('navMatches');
    const navChat = document.getElementById('navChat');
    const navMore = document.getElementById('navMore');
    
    const homeView = document.getElementById('home-view');
    const matchesView = document.getElementById('matches-view');
    const chatView = document.getElementById('chat-view');
    const moreView = document.getElementById('more-view');

    // Tabs inside Matches
    const tabRooms = document.getElementById('tabRooms');
    const tabRoommates = document.getElementById('tabRoommates');
    const listingsTarget = document.getElementById('listingsTarget');

    // Modals setup
    const listingModal = document.getElementById('listingModal');
    const openPostModalBtn = document.getElementById('openPostModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalForm = document.getElementById('modalForm');
    const modalHeadingTitle = document.getElementById('modalHeadingTitle');
    const genderFieldGroup = document.getElementById('genderFieldGroup');
    const formImageInput = document.getElementById('formImage');

    // More Controls
    const profileNameInput = document.getElementById('profileNameInput');
    const moreAvatarUpload = document.getElementById('moreAvatarUpload');
    const avatarDisplayImages = document.querySelectorAll('.global-user-avatar');
    const ctrlEditRequirement = document.getElementById('ctrlEditRequirement');
    const ctrlRemoveListing = document.getElementById('ctrlRemoveListing');
    const ctrlSetPreferences = document.getElementById('ctrlSetPreferences');

    // Preferences Selector Modal Elements
    const preferencesModal = document.getElementById('preferencesModal');
    const closePrefModalX = document.getElementById('closePrefModalX');
    const btnUpdatePreferences = document.getElementById('btnUpdatePreferences');
    const prefBubbles = document.querySelectorAll('.pref-item-bubble');

    // Chat Interface Components
    const chatThreadsTarget = document.getElementById('chatThreadsTarget');
    const activeChatHeader = document.getElementById('activeChatHeader');
    const chatMessageStream = document.getElementById('chatMessageStream');
    const chatInputBar = document.getElementById('chatInputBar');
    const chatMessageInput = document.getElementById('chatMessageInput');

    let currentAuthMethod = 'phone';
    let currentStep = 1; 
    let isRegistering = false;
    let currentMatchTab = 'rooms'; 
    let currentUserName = "Aryan Arya";
    let selectedThreadId = null;
    let selectedPreferencesList = [];
    let activeUserListingIndex = -1;

    let mockRoomsData = [];
    let mockRoommatesData = [];
    let chatConversations = [];


    // ==========================================================================
    // PHASE 1: LOGIN FLOW CONTROL & NAVIGATION REPAIR
    // ==========================================================================
    
    // UPDATED ROUTING FIX: Hide Landing completely, show Auth in block/grid layout
    joinBtn.addEventListener('click', () => {
        landingScreen.style.display = 'none';
        authScreen.style.display = 'block'; 
        console.log("Navigated to Auth Screen");
    });

    googleAuthBtn.addEventListener('click', () => {
        currentStep = 1;
        dynamicFieldsArea.style.display = 'none';
        nameFieldGroup.style.display = 'none';
        studentNameInput.required = false;
        userPasswordInput.required = false;
        actionBtn.innerText = "Continue";
        formTitle.innerText = "Login/Register";

        if (currentAuthMethod === 'phone') {
            currentAuthMethod = 'email';
            phoneGroup.style.display = 'none';
            document.getElementById('phoneNumber').required = false;
            emailGroup.style.display = 'flex';
            document.getElementById('emailAddress').required = true;
            googleAuthBtn.innerHTML = `Use Phone Number instead`;
        } else {
            currentAuthMethod = 'phone';
            phoneGroup.style.display = 'flex';
            document.getElementById('phoneNumber').required = true;
            emailGroup.style.display = 'none';
            document.getElementById('emailAddress').required = false;
            googleAuthBtn.innerHTML = `<img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/web-24dp/copy_of_24dp.png" alt="Google"> Continue with Google Email`;
        }
    });

    authForm.addEventListener('submit', (event) => {
        event.preventDefault(); 
        const identityKey = currentAuthMethod === 'phone' 
            ? document.getElementById('phoneNumber').value 
            : document.getElementById('emailAddress').value;

        let userDatabase = JSON.parse(localStorage.getItem('flatMateUserDB')) || {};

        if (currentStep === 1) {
            dynamicFieldsArea.style.display = 'block';
            userPasswordInput.required = true;

            if (userDatabase.hasOwnProperty(identityKey)) {
                isRegistering = false;
                formTitle.innerText = "Welcome Back";
                passwordLabel.innerText = "Enter your account entry password:";
                nameFieldGroup.style.display = 'none';
                studentNameInput.required = false;
            } else {
                isRegistering = true;
                formTitle.innerText = "Create Account";
                passwordLabel.innerText = "Create a login password:";
                nameFieldGroup.style.display = 'block';
                studentNameInput.required = true;
            }
            actionBtn.innerText = isRegistering ? "Register Account" : "Login";
            currentStep = 2; 

        } else if (currentStep === 2) {
            const inputPassword = userPasswordInput.value;
            if (inputPassword.trim().length < 4) return alert("Password must be at least 4 characters.");

            if (isRegistering) {
                currentUserName = studentNameInput.value.trim() || "User";
                userDatabase[identityKey] = { name: currentUserName, password: inputPassword };
                localStorage.setItem('flatMateUserDB', JSON.stringify(userDatabase));
            } else {
                if (userDatabase[identityKey].password !== inputPassword) return alert("❌ Incorrect Password.");
                currentUserName = userDatabase[identityKey].name;
            }

            welcomeGreeting.innerHTML = `Hi ${currentUserName}`;
            profileNameInput.value = currentUserName;
            
            // Navigate to Dashboard
            authScreen.style.display = 'none';
            dashboardScreen.style.display = 'flex';
            renderListings();
        }
    });

    // ==========================================================================
    // PHASE 2: VIEW NAV SYSTEM
    // ==========================================================================
    function switchSubView(target) {
        navHome.classList.remove('active');
        navMatches.classList.remove('active');
        navChat.classList.remove('active');
        navMore.classList.remove('active');
        
        homeView.style.display = 'none';
        matchesView.style.display = 'none';
        chatView.style.display = 'none';
        moreView.style.display = 'none';

        if (target === 'home') {
            navHome.classList.add('active');
            homeView.style.display = 'block';
        } else if (target === 'matches') {
            navMatches.classList.add('active');
            matchesView.style.display = 'block';
            renderListings();
        } else if (target === 'chat') {
            navChat.classList.add('active');
            chatView.style.display = 'block';
            renderChatThreads();
        } else if (target === 'more') {
            navMore.classList.add('active');
            moreView.style.display = 'block';
        }
    }

    navHome.onclick = (e) => { e.preventDefault(); switchSubView('home'); };
    navMatches.onclick = (e) => { e.preventDefault(); switchSubView('matches'); };
    navChat.onclick = (e) => { e.preventDefault(); switchSubView('chat'); };
    navMore.onclick = (e) => { e.preventDefault(); switchSubView('more'); };

    tabRooms.onclick = () => { currentMatchTab = 'rooms'; tabRooms.classList.add('active'); tabRoommates.classList.remove('active'); renderListings(); };
    tabRoommates.onclick = () => { currentMatchTab = 'roommates'; tabRoommates.classList.add('active'); tabRooms.classList.remove('active'); renderListings(); };

    // ==========================================================================
    // PHASE 3: GRID LAYOUT RENDERER
    // ==========================================================================
    function renderListings() {
        listingsTarget.innerHTML = "";
        if (currentMatchTab === 'rooms') {
            if (mockRoomsData.length === 0) {
                listingsTarget.innerHTML = `<div style="grid-column: span 2; text-align:center; padding:40px; color:#7f8c8d;">No rooms posted yet.</div>`;
                return;
            }
            mockRoomsData.forEach(room => {
                listingsTarget.innerHTML += `
                    <div class="listing-card">
                        <img src="${room.img}" class="listing-thumbnail">
                        <div class="listing-details">
                            <h3 class="listing-user-title">${room.location}</h3>
                            <p class="listing-meta-row">Looking for: <strong>${room.gender}</strong></p>
                            <p class="listing-price-tag">₹${room.rent}<span>/month</span></p>
                            <div class="listing-actions-cluster">
                                <a href="tel:${room.phone}" class="circle-action-icon">📞</a>
                                <div class="circle-action-icon" onclick="triggerDirectChat('${room.location}', '${room.img}')">💬</div>
                            </div>
                        </div>
                        <div class="match-pill">★ 100% Match</div>
                    </div>`;
            });
        } else {
            if (mockRoommatesData.length === 0) {
                listingsTarget.innerHTML = `<div style="grid-column: span 2; text-align:center; padding:40px; color:#7f8c8d;">No roommate profiles posted yet.</div>`;
                return;
            }
            mockRoommatesData.forEach(b => {
                listingsTarget.innerHTML += `
                    <div class="listing-card">
                        <img src="${b.img}" class="listing-thumbnail" style="border-radius:50%">
                        <div class="listing-details">
                            <h3 class="listing-user-title">${b.name}</h3>
                            <p class="listing-meta-row">📍 ${b.location}</p>
                            <p class="listing-price-tag">Budget: ₹${b.rent}<span>/month</span></p>
                            <div class="listing-actions-cluster">
                                <a href="tel:${b.phone}" class="circle-action-icon">📞</a>
                                <div class="circle-action-icon" onclick="triggerDirectChat('${b.name}', '${b.img}')">💬</div>
                            </div>
                        </div>
                        <div class="match-pill">★ 100% Match</div>
                    </div>`;
            });
        }
    }

    // ==========================================================================
    // PHASE 4: CHAT ACTIONS INTERACTION
    // ==========================================================================
    function renderChatThreads() {
        chatThreadsTarget.innerHTML = "";
        if (chatConversations.length === 0) {
            chatThreadsTarget.innerHTML = `<div style="text-align:center; padding:30px; color:#cbd5e1;">No active chats.</div>`;
            return;
        }
        chatConversations.forEach(t => {
            const activeClass = selectedThreadId === t.id ? "active" : "";
            chatThreadsTarget.innerHTML += `
                <div class="chat-thread-item ${activeClass}" onclick="openChatWorkspace(${t.id})">
                    <img src="${t.avatar}" class="chat-item-avatar">
                    <div class="chat-item-info">
                        <div class="chat-item-header"><span class="chat-item-name">${t.name}</span></div>
                        <div class="chat-item-preview">${t.lastMessage}</div>
                    </div>
                </div>`;
        });
    }

    window.openChatWorkspace = function(threadId) {
        selectedThreadId = threadId;
        const activeThread = chatConversations.find(t => t.id === threadId);
        if (!activeThread) return;

        activeChatHeader.innerHTML = `
            <img src="${activeThread.avatar}" class="profile-avatar" style="width:40px; height:40px;">
            <div><h4>${activeThread.name}</h4><p style="color:#2ecc71; font-size:0.8rem; font-weight:700;">● Active</p></div>`;

        chatMessageStream.innerHTML = "";
        activeThread.messages.forEach(msg => {
            const bubbleType = msg.sender === 'you' ? 'outgoing' : 'incoming';
            chatMessageStream.innerHTML += `<div class="message-bubble ${bubbleType}">${msg.text}</div>`;
        });

        chatInputBar.style.display = "flex";
        renderChatThreads();
        chatMessageStream.scrollTop = chatMessageStream.scrollHeight;
    };

    window.triggerDirectChat = function(name, avatarUrl) {
        let existingThread = chatConversations.find(t => t.name === name);
        if (!existingThread) {
            existingThread = {
                id: Date.now(), name: name, avatar: avatarUrl || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150",
                lastMessage: "Conversation initiated.", messages: [{ sender: "them", text: `Hi! Let's connect about the listing.` }]
            };
            chatConversations.unshift(existingThread);
        }
        switchSubView('chat');
        openChatWorkspace(existingThread.id);
    };

    chatInputBar.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = chatMessageInput.value.trim();
        if (!txt || selectedThreadId === null) return;
        const currentThread = chatConversations.find(t => t.id === selectedThreadId);
        if (currentThread) {
            currentThread.messages.push({ sender: "you", text: txt });
            currentThread.lastMessage = txt;
            chatMessageInput.value = "";
            openChatWorkspace(selectedThreadId);
        }
    });

    // ==========================================================================
    // PHASE 5: USER MORE CONTROL SETTING SUITE
    // ==========================================================================
    profileNameInput.addEventListener('change', () => {
        currentUserName = profileNameInput.value.trim() || "User";
        welcomeGreeting.innerHTML = `Hi ${currentUserName}`;
    });

    moreAvatarUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                avatarDisplayImages.forEach(img => img.src = event.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    ctrlEditRequirement.onclick = () => {
        if (currentMatchTab === 'rooms' && mockRoomsData.length > 0) {
            const item = mockRoomsData[0];
            document.getElementById('formLocation').value = item.location;
            document.getElementById('formRent').value = Number(item.rent.replace(/,/g, ''));
            document.getElementById('formPhone').value = item.phone;
            modalHeadingTitle.innerText = "Modify Active Post Details";
            activeUserListingIndex = 0; 
            listingModal.style.display = 'flex';
        } else if (currentMatchTab === 'roommates' && mockRoommatesData.length > 0) {
            const item = mockRoommatesData[0];
            document.getElementById('formLocation').value = item.location;
            document.getElementById('formRent').value = Number(item.rent.replace(/,/g, ''));
            document.getElementById('formPhone').value = item.phone;
            modalHeadingTitle.innerText = "Modify Profile Details";
            activeUserListingIndex = 0;
            listingModal.style.display = 'flex';
        } else {
            alert("No listed requirements to modify yet.");
        }
    };

    ctrlRemoveListing.onclick = () => {
        if (currentMatchTab === 'rooms' && mockRoomsData.length > 0) {
            mockRoomsData.shift();
            alert("Listing successfully removed!");
            renderListings();
        } else if (currentMatchTab === 'roommates' && mockRoommatesData.length > 0) {
            mockRoommatesData.shift();
            alert("Listing card successfully removed!");
            renderListings();
        } else {
            alert("No active listings found to remove.");
        }
    };

    ctrlSetPreferences.onclick = () => preferencesModal.style.display = 'flex';
    closePrefModalX.onclick = () => preferencesModal.style.display = 'none';

    prefBubbles.forEach(b => {
        b.onclick = () => {
            const val = b.getAttribute('data-pref');
            if (b.classList.contains('selected')) {
                b.classList.remove('selected');
                selectedPreferencesList = selectedPreferencesList.filter(p => p !== val);
            } else {
                b.classList.add('selected');
                selectedPreferencesList.push(val);
            }
        };
    });

    btnUpdatePreferences.onclick = () => {
        if (selectedPreferencesList.length < 5) {
            alert(`⚠️ Choose at least 5 preferences to get matched.`);
            return;
        }
        preferencesModal.style.display = 'none';
        alert("🎉 Preferences successfully updated!");
    };

    openPostModalBtn.onclick = () => {
        activeUserListingIndex = -1;
        modalForm.reset();
        modalHeadingTitle.innerText = currentMatchTab === 'rooms' ? "Post Available Room" : "List Myself as Roommate Partner";
        genderFieldGroup.style.display = currentMatchTab === 'rooms' ? "block" : "none";
        listingModal.style.display = 'flex';
    };
    closeModalBtn.onclick = () => listingModal.style.display = 'none';

    modalForm.onsubmit = (e) => {
        e.preventDefault();
        const loc = document.getElementById('formLocation').value;
        const rentAmt = Number(document.getElementById('formRent').value).toLocaleString('en-IN');
        const phoneNo = document.getElementById('formPhone').value;
        const gen = document.getElementById('formGender').value;
        const imgFile = formImageInput.files[0];

        const proceedAndSave = (imgSrc) => {
            if (activeUserListingIndex !== -1) {
                if (currentMatchTab === 'rooms') {
                    mockRoomsData[activeUserListingIndex] = { location: loc, rent: rentAmt, phone: phoneNo, gender: gen, img: imgSrc };
                } else {
                    mockRoommatesData[activeUserListingIndex] = { name: currentUserName, location: loc, rent: rentAmt, phone: phoneNo, img: imgSrc };
                }
            } else {
                if (currentMatchTab === 'rooms') {
                    mockRoomsData.unshift({ location: loc, rent: rentAmt, phone: phoneNo, gender: gen, img: imgSrc });
                } else {
                    mockRoommatesData.unshift({ name: currentUserName, location: loc, rent: rentAmt, phone: phoneNo, img: imgSrc });
                }
            }
            listingModal.style.display = 'none';
            renderListings();
        };

        if (imgFile) {
            const r = new FileReader();
            r.onload = (ev) => proceedAndSave(ev.target.result);
            r.readAsDataURL(imgFile);
        } else {
            proceedAndSave("https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=200");
        }
    };
});