const SUPABASE_URL = 'https://mrwjjdywjwvzrdkgwbtm.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1yd2pqZHl3and2enJka2d3YnRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyNDgxMTMsImV4cCI6MjA4ODgyNDExM30.rv1RHc1KRVn3yH5ZeUojERkGi7diAYtekuqHf1N1TYI';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    const welcomeView = document.getElementById('welcome-view');
    const publicView = document.getElementById('public-view');
    const adminView = document.getElementById('admin-view');
    const backToWelcomeBtn = document.getElementById('back-to-welcome-btn');
    const publicClassTitle = document.getElementById('public-class-title');
    const classBtns = document.querySelectorAll('.class-btn');
    let selectedClass = null;

    const mainHeader = document.getElementById('main-header');
    const mainFooter = document.getElementById('main-footer');
    const loginBtn = document.getElementById('login-btn');
    const loginModal = document.getElementById('login-modal');
    const closeLogin = document.getElementById('close-login');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutBtn = document.getElementById('logout-btn');
    const viewSiteBtn = document.getElementById('view-site-btn');

    // Enrollment Elements
    const enrollModal = document.getElementById('enroll-modal');
    const closeEnroll = document.getElementById('close-enroll');
    const enrollForm = document.getElementById('enroll-form');
    const prevSchoolDetails = document.getElementById('enroll-prev-school-details');
    const enrollPrevSchoolName = document.getElementById('enroll-prev-school-name');
    const enrollPrevPercentage = document.getElementById('enroll-prev-percentage');

    // Site Details Elements
    const schoolLogo = document.getElementById('school-logo');
    const schoolName = document.getElementById('school-name');
    const headerText = document.getElementById('header-text');

    // Admin Settings Form Elements
    const settingsForm = document.getElementById('settings-form');
    const editSchoolName = document.getElementById('edit-school-name');
    const editHeaderText = document.getElementById('edit-header-text');
    const editWelcomeBg = document.getElementById('edit-welcome-bg');
    const editLogo = document.getElementById('edit-logo');
    const logoPreview = document.getElementById('logo-preview');
    const settingsSuccess = document.getElementById('settings-success');

    // Admin Upload Form Elements
    const uploadForm = document.getElementById('upload-form');
    const pdfTitle = document.getElementById('pdf-title');
    const pdfClass = document.getElementById('pdf-class');
    const pdfCategory = document.getElementById('pdf-category');
    const pdfFile = document.getElementById('pdf-file');
    const uploadSuccess = document.getElementById('upload-success');
    
    // Lists & Tables
    const adminDocList = document.getElementById('admin-doc-list');
    const noDocsMsg = document.getElementById('no-docs-msg');

    // Admin Update Elements
    const updateForm = document.getElementById('update-form');
    const updateTextInput = document.getElementById('update-text');
    const updateImageInput = document.getElementById('update-image');
    const updatePreview = document.getElementById('update-preview');
    const clearUpdateImgBtn = document.getElementById('clear-update-img-btn');
    const updateSuccess = document.getElementById('update-success');

    // Pending UI uploads
    let pendingWelcomeBg = null;
    let pendingLogo = null;
    let pendingUpdateImage = null;

    // Current fetched settings
    let currentSettings = {
        name: "Ali Grammar Secondary School",
        header: "Education For All",
        logoUrl: null,
        welcomeBgUrl: null
    };

    let latestUpdateStore = {
        text: null,
        imageUrl: null,
        date: null
    };

    // ---- Initialize ----
    
    document.getElementById('current-year').textContent = new Date().getFullYear();

    const isLoggedIn = sessionStorage.getItem('agss_admin') === 'true';
    if (isLoggedIn) {
        showAdminView();
    } else {
        showWelcomeView();
    }

    loadSiteSettings();
    loadDocuments();
    loadLatestUpdate();

    // ---- Event Listeners ----

    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 768) {
            if (window.scrollY > 60) {
                if(mainHeader) mainHeader.classList.add('header-hidden');
            } else if (window.scrollY <= 10) {
                if(mainHeader) mainHeader.classList.remove('header-hidden');
            }
        } else {
            if(mainHeader) mainHeader.classList.remove('header-hidden');
        }
    });

    // Enroll Now
    const enrollNowBtn = document.getElementById('enroll-now-btn');
    if(enrollNowBtn && enrollModal) {
        enrollNowBtn.addEventListener('click', () => {
            enrollModal.style.display = 'flex';
        });
    }

    if (closeEnroll && enrollModal && enrollForm) {
        closeEnroll.addEventListener('click', () => {
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            enrollPrevSchoolName.removeAttribute('required');
            enrollPrevPercentage.removeAttribute('required');
        });
    }

    const studentStatusRadios = document.querySelectorAll('input[name="student-status"]');
    studentStatusRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Previous School') {
                prevSchoolDetails.style.display = 'block';
                enrollPrevSchoolName.setAttribute('required', 'true');
                enrollPrevPercentage.setAttribute('required', 'true');
            } else {
                prevSchoolDetails.style.display = 'none';
                enrollPrevSchoolName.removeAttribute('required');
                enrollPrevPercentage.removeAttribute('required');
            }
        });
    });

    if (enrollForm) {
        enrollForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const sName = document.getElementById('enroll-student-name').value;
            const fName = document.getElementById('enroll-father-name').value;
            const age = document.getElementById('enroll-age').value;
            const phone = document.getElementById('enroll-phone').value;
            
            let status = 'Fresh';
            studentStatusRadios.forEach(radio => {
                if (radio.checked) {
                    status = radio.value;
                }
            });

            let message = `*New Enrollment Application*\n\n`;
            message += `*Student Name:* ${sName}\n`;
            message += `*Father's Name:* ${fName}\n`;
            message += `*Age:* ${age}\n`;
            message += `*Phone:* ${phone}\n`;
            message += `*Status:* ${status}\n`;
            
            if (status === 'Previous School') {
                message += `*Previous School Name:* ${enrollPrevSchoolName.value}\n`;
                message += `*Percentage of Previous Class:* ${enrollPrevPercentage.value}\n`;
            }

            const encodedMessage = encodeURIComponent(message);
            const whatsappNumber = '923172158715';
            const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
            
            window.open(whatsappUrl, '_blank');
            
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            enrollPrevSchoolName.removeAttribute('required');
            enrollPrevPercentage.removeAttribute('required');
        });
    }

    // Class selection
    classBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedClass = btn.getAttribute('data-class');
            publicClassTitle.textContent = selectedClass + " - Academic Portal";
            backToWelcomeBtn.classList.remove('view-hidden');
            showPublicView();
            loadDocuments();
        });
    });

    backToWelcomeBtn.addEventListener('click', () => {
        selectedClass = null;
        backToWelcomeBtn.classList.add('view-hidden');
        showWelcomeView();
    });

    // Auth flows
    loginBtn.addEventListener('click', () => {
        loginModal.style.display = 'flex';
    });

    closeLogin.addEventListener('click', () => {
        loginModal.style.display = 'none';
        loginError.style.display = 'none';
        loginForm.reset();
    });

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.style.display = 'none';
        }
        if (enrollModal && e.target === enrollModal) {
            enrollModal.style.display = 'none';
            enrollForm.reset();
            prevSchoolDetails.style.display = 'none';
            if (enrollPrevSchoolName) enrollPrevSchoolName.removeAttribute('required');
            if (enrollPrevPercentage) enrollPrevPercentage.removeAttribute('required');
        }
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = document.getElementById('username').value;
        const p = document.getElementById('password').value;

        if (u === 'agss' && p === 'agss76') {
            sessionStorage.setItem('agss_admin', 'true');
            loginModal.style.display = 'none';
            loginError.style.display = 'none';
            loginForm.reset();
            showAdminView();
        } else {
            loginError.textContent = 'Invalid username or password.';
            loginError.style.display = 'block';
        }
    });

    logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('agss_admin');
        showWelcomeView();
    });

    viewSiteBtn.addEventListener('click', () => {
        showWelcomeView();
        loginBtn.innerHTML = '<i class="fa-solid fa-gauge"></i>';
        loginBtn.title = "Back to Dashboard";
        
        loginBtn.onclick = function overrideClick() {
            if(sessionStorage.getItem('agss_admin') === 'true') {
                showAdminView();
            } else {
                loginModal.style.display = 'flex';
            }
        };
    });

    function resetLoginBtn() {
        loginBtn.innerHTML = '<i class="fa-solid fa-user-tie"></i>';
        loginBtn.title = "Admin Login";
        loginBtn.onclick = null;
    }

    // Settings Submissions
    editWelcomeBg.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            pendingWelcomeBg = file;
        }
    });

    editLogo.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            pendingLogo = file;
            const reader = new FileReader();
            reader.onload = function(event) {
                logoPreview.src = event.target.result;
                logoPreview.classList.remove('hidden-img');
            };
            reader.readAsDataURL(file);
        }
    });

    settingsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = settingsForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        btn.disabled = true;

        try {
            let updatePayload = {
                name: editSchoolName.value || currentSettings.name,
                header: editHeaderText.value || currentSettings.header,
                updated_at: new Date().toISOString()
            };

            // Upload Logo
            if (pendingLogo) {
                const logoPath = 'images/' + Date.now() + '_' + pendingLogo.name;
                const { error: logoError } = await supabaseClient.storage.from('agss_media').upload(logoPath, pendingLogo);
                if (!logoError) {
                    const { data: { publicUrl } } = supabaseClient.storage.from('agss_media').getPublicUrl(logoPath);
                    updatePayload.logo_path = publicUrl;
                }
            }

            // Upload Welcome BG
            if (pendingWelcomeBg) {
                const bgPath = 'images/' + Date.now() + '_' + pendingWelcomeBg.name;
                const { error: bgError } = await supabaseClient.storage.from('agss_media').upload(bgPath, pendingWelcomeBg);
                if (!bgError) {
                    const { data: { publicUrl } } = supabaseClient.storage.from('agss_media').getPublicUrl(bgPath);
                    updatePayload.welcome_bg_path = publicUrl;
                }
            }

            const { error: dbError } = await supabaseClient.from('site_settings').update(updatePayload).eq('id', 1);

            if (!dbError) {
                settingsSuccess.textContent = "Settings saved successfully!";
                settingsSuccess.style.display = 'block';
                setTimeout(() => { settingsSuccess.style.display = 'none'; }, 3000);
                pendingLogo = null;
                pendingWelcomeBg = null;
                loadSiteSettings(); // Refresh
            } else {
                throw dbError;
            }

        } catch (error) {
            console.error("Error saving settings:", error);
            alert("Failed to save settings. Check console for details.");
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    // PDF Upload Form
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = pdfTitle.value.trim();
        const docClass = pdfClass.value;
        const category = pdfCategory.value;
        const file = pdfFile.files[0];

        if (!title || !file) return;

        const btn = uploadForm.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Uploading...';
        btn.disabled = true;

        try {
            const filePath = 'pdfs/' + Date.now() + '_' + file.name.replace(/[^a-zA-Z0-9.\-]/g, '_');
            const { error: uplError } = await supabaseClient.storage.from('agss_media').upload(filePath, file);

            if (uplError) throw uplError;

            const { data: { publicUrl } } = supabaseClient.storage.from('agss_media').getPublicUrl(filePath);

            const { error: dbError } = await supabaseClient.from('documents').insert([{
                title: title,
                class_level: docClass,
                category: category,
                file_path: publicUrl
            }]);

            if (dbError) throw dbError;

            uploadSuccess.textContent = "Document uploaded successfully!";
            uploadSuccess.style.display = 'block';
            setTimeout(() => { uploadSuccess.style.display = 'none'; }, 3000);
            
            uploadForm.reset();
            loadDocuments();

        } catch (error) {
            console.error("Error uploading file:", error);
            alert("Failed to upload document.");
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    // Latest Update Submission
    if (updateImageInput) {
        updateImageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                pendingUpdateImage = file;
                const reader = new FileReader();
                reader.onload = function(event) {
                    if(updatePreview) {
                        updatePreview.src = event.target.result;
                        updatePreview.classList.remove('hidden-img');
                    }
                    if(clearUpdateImgBtn) clearUpdateImgBtn.classList.remove('view-hidden');
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (clearUpdateImgBtn) {
        clearUpdateImgBtn.addEventListener('click', () => {
            pendingUpdateImage = null;
            if(updatePreview) {
                updatePreview.src = "";
                updatePreview.classList.add('hidden-img');
            }
            clearUpdateImgBtn.classList.add('view-hidden');
            if(updateImageInput) updateImageInput.value = "";
        });
    }

    if (updateForm) {
        updateForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const textContent = updateTextInput ? updateTextInput.value.trim() : "";
            
            // Allow clearing by sending empty text and clear image
            if (!textContent && !pendingUpdateImage && (!latestUpdateStore.imageUrl || (updatePreview && updatePreview.src === ""))) {
                 // Might want to allow clearing out everything
            }

            const btn = updateForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Publishing...';
            btn.disabled = true;

            try {
                let updatePayload = { text: textContent, date_added: new Date().toISOString() };

                // Handle clear image (if user pressed "Remove image")
                if(updatePreview && updatePreview.src === "") {
                     updatePayload.image_path = null;
                }

                if (pendingUpdateImage) {
                    const imgPath = 'images/' + Date.now() + '_' + pendingUpdateImage.name;
                    const { error: imgError } = await supabaseClient.storage.from('agss_media').upload(imgPath, pendingUpdateImage);
                    if (!imgError) {
                        const { data: { publicUrl } } = supabaseClient.storage.from('agss_media').getPublicUrl(imgPath);
                        updatePayload.image_path = publicUrl;
                    }
                }

                const { error: dbError } = await supabaseClient.from('latest_updates').update(updatePayload).eq('id', 1);
                
                if (dbError) throw dbError;
                
                if(updateSuccess) {
                    updateSuccess.textContent = "Update published successfully!";
                    updateSuccess.style.display = 'block';
                    setTimeout(() => { updateSuccess.style.display = 'none'; }, 3000);
                }
                
                pendingUpdateImage = null;
                loadLatestUpdate();

            } catch(error) {
                console.error("Error publishing update:", error);
                alert("Failed to publish update.");
            } finally {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }
        });
    }


    // ---- Helper Functions ----

    function showWelcomeView() {
        if(mainHeader) mainHeader.classList.remove('view-hidden');
        if(mainFooter) mainFooter.classList.remove('view-hidden');
        publicView.classList.remove('view-active');
        publicView.classList.add('view-hidden');
        adminView.classList.remove('view-active');
        adminView.classList.add('view-hidden');
        
        welcomeView.classList.remove('view-hidden');
        welcomeView.classList.add('view-active');
        resetLoginBtn();
    }

    function showAdminView() {
        if(mainHeader) mainHeader.classList.add('view-hidden');
        if(mainFooter) mainFooter.classList.add('view-hidden');
        welcomeView.classList.remove('view-active');
        welcomeView.classList.add('view-hidden');
        publicView.classList.remove('view-active');
        publicView.classList.add('view-hidden');
        
        adminView.classList.remove('view-hidden');
        adminView.classList.add('view-active');
        
        populateSettingsForm();
        loadDocuments();
    }

    function showPublicView() {
        if(mainHeader) mainHeader.classList.remove('view-hidden');
        if(mainFooter) mainFooter.classList.remove('view-hidden');
        adminView.classList.remove('view-active');
        adminView.classList.add('view-hidden');
        welcomeView.classList.remove('view-active');
        welcomeView.classList.add('view-hidden');
        
        publicView.classList.remove('view-hidden');
        publicView.classList.add('view-active');
        
        resetLoginBtn();
    }

    async function loadSiteSettings() {
        try {
            const { data, error } = await supabaseClient.from('site_settings').select('*').eq('id', 1).single();
            if (data && !error) {
                currentSettings.name = data.name || "Ali Grammar Secondary School";
                currentSettings.header = data.header || "Education For All";
                currentSettings.logoUrl = data.logo_path;
                currentSettings.welcomeBgUrl = data.welcome_bg_path;
                applySettings();
                populateSettingsForm();
            }
        } catch(e) {
            console.error(e);
        }
    }

    function applySettings() {
        schoolName.textContent = currentSettings.name;
        headerText.textContent = currentSettings.header;
        
        if (currentSettings.welcomeBgUrl) {
            const welcomeHeaderBg = document.querySelector('.welcome-header-bg');
            if(welcomeHeaderBg) {
                welcomeHeaderBg.style.backgroundImage = `linear-gradient(rgba(30, 58, 138, 0.7), rgba(30, 58, 138, 0.7)), url("${currentSettings.welcomeBgUrl}")`;
                welcomeHeaderBg.style.backgroundSize = 'cover';
                welcomeHeaderBg.style.backgroundPosition = 'center';
            }
        }

        if (currentSettings.logoUrl) {
            schoolLogo.src = currentSettings.logoUrl;
            schoolLogo.classList.remove('hidden-img');
        } else {
            schoolLogo.classList.add('hidden-img');
        }
    }

    function populateSettingsForm() {
        editSchoolName.value = currentSettings.name || '';
        editHeaderText.value = currentSettings.header || '';
        if (currentSettings.logoUrl) {
            logoPreview.src = currentSettings.logoUrl;
            logoPreview.classList.remove('hidden-img');
        }
    }

    async function loadDocuments() {
        try {
            const { data: docs, error } = await supabaseClient.from('documents').select('*').order('date_added', { ascending: false });
            if (error) throw error;
            
            // Re-render Public Lists
            const filteredDocs = (docs || []).filter(d => !selectedClass || d.class_level === selectedClass || d.class_level === 'All');
            renderPublicList('list-timetable', filteredDocs.filter(d => d.category === 'timetable'));
            renderPublicList('list-syllabus', filteredDocs.filter(d => d.category === 'syllabus'));
            renderPublicList('list-pastpapers', filteredDocs.filter(d => d.category === 'pastpapers'));
            renderPublicList('list-entrytest', filteredDocs.filter(d => d.category === 'entrytest'));

            // Re-render Admin Table if active
            if (sessionStorage.getItem('agss_admin') === 'true') {
                loadAdminDocumentsTable(docs || []);
            }

        } catch (error) {
            console.error("Error loading documents:", error);
        }
    }

    function renderPublicList(containerId, docs) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        if (docs.length === 0) {
            container.innerHTML = '<p class="empty-state">No files available yet.</p>';
            return;
        }

        docs.forEach(doc => {
            const a = document.createElement('a');
            a.href = doc.file_path; // Points to Supabase public URL
            a.target = "_blank";
            a.className = 'pdf-item glass-effect';
            
            a.innerHTML = `
                <div class="pdf-item-title">
                    <i class="fa-solid fa-file-pdf"></i>
                    <span>${doc.title}</span>
                </div>
                <i class="fa-solid fa-download"></i>
            `;
            container.appendChild(a);
        });
    }

    function loadAdminDocumentsTable(docs) {
        try {
            adminDocList.innerHTML = '';

            if (docs.length === 0) {
                noDocsMsg.style.display = 'block';
            } else {
                noDocsMsg.style.display = 'none';
                
                const categoryNames = {
                    'timetable': 'School Timetable',
                    'syllabus': 'Syllabus',
                    'pastpapers': 'Past Papers',
                    'entrytest': 'Entry Test Papers'
                };

                docs.forEach(doc => {
                    const tr = document.createElement('tr');
                    const dDate = new Date(doc.date_added).toLocaleDateString('en-GB');
                    tr.innerHTML = `
                        <td><strong>${doc.title}</strong></td>
                        <td><span class="badge badge-class">${doc.class_level || 'All'}</span></td>
                        <td>${categoryNames[doc.category] || doc.category}</td>
                        <td>${dDate}</td>
                        <td>
                            <button class="btn-delete" title="Delete Document" data-id="${doc.id}">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </td>
                    `;
                    
                    adminDocList.appendChild(tr);
                });

                const deleteBtns = document.querySelectorAll('.btn-delete');
                deleteBtns.forEach(btn => {
                    btn.addEventListener('click', function() {
                        deleteDocument(this.getAttribute('data-id'));
                    });
                });
            }
        } catch (error) {
            console.error("Error loading admin table:", error);
        }
    }

    async function deleteDocument(id) {
        if (!confirm("Are you sure you want to delete this document?")) return;
        
        try {
            // Option to delete the object from storage as well
            const { data: docData } = await supabaseClient.from('documents').select('file_path').eq('id', id).single();
            if(docData && docData.file_path) {
                // Determine path from publicUrl
                const parsedUrl = new URL(docData.file_path);
                const pathParts = parsedUrl.pathname.split('/public/agss_media/')[1];
                if(pathParts) {
                    await supabaseClient.storage.from('agss_media').remove([pathParts]);
                }
            }

            const { error } = await supabaseClient.from('documents').delete().eq('id', id);
            if(error) throw error;
            
            loadDocuments();
        } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document.");
        }
    }

    async function loadLatestUpdate() {
        try {
            const { data, error } = await supabaseClient.from('latest_updates').select('*').eq('id', 1).single();
            if(data && !error) {
                latestUpdateStore = {
                    text: data.text,
                    imageUrl: data.image_path,
                    date: new Date(data.date_added).toLocaleDateString('en-GB')
                };

                const updateContainer = document.getElementById('latest-update-content');
                if (updateContainer) {
                    if(!data.text && !data.image_path) {
                        updateContainer.innerHTML = '<p class="empty-state">No updates available at the moment.</p>';
                    } else {
                        let html = `<div class="update-date"><i class="fa-solid fa-clock"></i> ${latestUpdateStore.date}</div>`;
                        if (data.text) {
                            html += `<div class="update-text">${data.text.replace(/\n/g, '<br>')}</div>`;
                        }
                        if (data.image_path) {
                            html += `<img src="${data.image_path}" class="update-image" alt="Latest Update Image">`;
                        }
                        updateContainer.innerHTML = html;
                    }
                }

                if(updateTextInput && updateTextInput.value === '' && data.text) {
                    updateTextInput.value = data.text;
                }
                if (updatePreview) {
                    if (data.image_path) {
                        updatePreview.src = data.image_path;
                        updatePreview.classList.remove('hidden-img');
                        if(clearUpdateImgBtn) clearUpdateImgBtn.classList.remove('view-hidden');
                    } else {
                        updatePreview.src = "";
                        updatePreview.classList.add('hidden-img');
                        if(clearUpdateImgBtn) clearUpdateImgBtn.classList.add('view-hidden');
                    }
                }
            }
        } catch(e) {
            console.error("Error loading update", e);
        }
    }

});
