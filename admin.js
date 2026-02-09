// Admin Panel Application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize admin app
    initAdminApp();
    
    // Check if user is already logged in
    checkLoginStatus();
});

// Admin State
const AdminState = {
    isLoggedIn: false,
    currentSection: 'dashboard',
    posts: [],
    gallery: [],
    videos: [],
    profile: {},
    adminCredentials: {
        username: 'admin',
        password: 'password123'
    },
    uploadedFiles: [],
    currentPage: {
        posts: 1,
        gallery: 1,
        videos: 1
    },
    itemsPerPage: 10,
    pendingAction: null,
    isUploading: false
};

// Initialize admin application
function initAdminApp() {
    // Login form
    setupLogin();
    
    // Navigation
    setupAdminNavigation();
    
    // Logout button
    setupLogout();
    
    // File uploads
    setupAdminFileUploads();
    
    // Forms
    setupAdminForms();
    
    // Quick actions
    setupQuickActions();
    
    // Modal
    setupAdminModal();
    
    // Toast
    setupToast();
    
    // Load data
    loadAdminData();
    
    // Setup mobile-specific features
    setupMobileFeatures();
}

// Setup mobile-specific features
function setupMobileFeatures() {
    // Fix for iOS 100vh issue
    function setVH() {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);
    
    // Prevent pull-to-refresh in admin panel
    let lastTouchY = 0;
    const touchStartHandler = (e) => {
        if (e.touches.length !== 1) return;
        lastTouchY = e.touches[0].clientY;
        
        // If the user is at the top of the page, disable pull-to-refresh
        if (window.scrollY === 0) {
            e.preventDefault();
        }
    };
    
    document.addEventListener('touchstart', touchStartHandler, { passive: false });
    
    // Better touch feedback for buttons
    document.querySelectorAll('button, .btn, .admin-nav-link, .action-btn').forEach(btn => {
        btn.addEventListener('touchstart', function() {
            this.classList.add('btn-touch');
        }, { passive: true });
        
        btn.addEventListener('touchend', function() {
            this.classList.remove('btn-touch');
        }, { passive: true });
    });
}

// Check login status
function checkLoginStatus() {
    const savedLogin = localStorage.getItem('admin_logged_in');
    const savedCredentials = localStorage.getItem('admin_credentials');
    
    if (savedLogin === 'true' && savedCredentials) {
        try {
            AdminState.adminCredentials = JSON.parse(savedCredentials);
            showAdminDashboard();
        } catch (e) {
            console.error('Error parsing saved credentials:', e);
            localStorage.removeItem('admin_logged_in');
            localStorage.removeItem('admin_credentials');
        }
    }
}

// Setup login
function setupLogin() {
    const loginForm = document.getElementById('loginForm');
    
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        // Validate inputs
        if (!username || !password) {
            showToast('Login Failed', 'Please enter both username and password', 'error');
            return;
        }
        
        // Check credentials
        if (username === AdminState.adminCredentials.username && 
            password === AdminState.adminCredentials.password) {
            
            // Save login state if remember me is checked
            if (rememberMe) {
                localStorage.setItem('admin_logged_in', 'true');
                localStorage.setItem('admin_credentials', JSON.stringify(AdminState.adminCredentials));
            } else {
                sessionStorage.setItem('admin_logged_in', 'true');
            }
            
            AdminState.isLoggedIn = true;
            showAdminDashboard();
            showToast('Login Successful', 'Welcome to the admin panel!', 'success');
        } else {
            showToast('Login Failed', 'Invalid username or password', 'error');
            
            // Add shake animation to form
            loginForm.classList.add('shake');
            setTimeout(() => loginForm.classList.remove('shake'), 500);
        }
    });
    
    // Add shake animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .shake {
            animation: shake 0.5s ease-in-out;
        }
        .btn-touch {
            opacity: 0.7;
        }
    `;
    document.head.appendChild(style);
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Load dashboard data
    loadDashboardStats();
    loadRecentActivity();
    
    // Set today's date in create post form
    const postDateInput = document.getElementById('adminPostDate');
    if (postDateInput) {
        const today = new Date().toISOString().split('T')[0];
        postDateInput.value = today;
        postDateInput.min = today; // Can't select past dates
    }
}

// Setup logout
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            localStorage.removeItem('admin_logged_in');
            sessionStorage.removeItem('admin_logged_in');
            AdminState.isLoggedIn = false;
            
            document.getElementById('adminDashboard').style.display = 'none';
            document.getElementById('loginScreen').style.display = 'flex';
            
            // Clear form
            document.getElementById('loginForm').reset();
            
            showToast('Logged Out', 'You have been successfully logged out', 'info');
        });
    }
}

// Setup admin navigation
function setupAdminNavigation() {
    const navLinks = document.querySelectorAll('.admin-nav-link');
    const actionBtns = document.querySelectorAll('.action-btn[data-section]');
    
    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Get target section
            const sectionId = this.getAttribute('data-section');
            
            // Switch section
            switchAdminSection(sectionId);
        });
    });
    
    // Quick action buttons
    actionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            
            // Update navigation
            navLinks.forEach(l => l.classList.remove('active'));
            const targetLink = document.querySelector(`.admin-nav-link[data-section="${sectionId}"]`);
            if (targetLink) {
                targetLink.classList.add('active');
            }
            
            // Switch section
            switchAdminSection(sectionId);
        });
    });
    
    // Profile update button
    const updateProfileBtn = document.getElementById('updateProfileBtn');
    if (updateProfileBtn) {
        updateProfileBtn.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            const profileLink = document.querySelector('.admin-nav-link[data-section="profile"]');
            if (profileLink) {
                profileLink.classList.add('active');
                switchAdminSection('profile');
            }
        });
    }
    
    // Handle window resize to show/hide text in nav links
    function handleNavText() {
        const isMobile = window.innerWidth <= 768;
        navLinks.forEach(link => {
            const span = link.querySelector('span');
            if (span) {
                span.style.display = isMobile ? 'none' : 'inline';
            }
        });
    }
    
    handleNavText();
    window.addEventListener('resize', handleNavText);
}

// Switch admin section
function switchAdminSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        AdminState.currentSection = sectionId;
        
        // Load section data
        switch(sectionId) {
            case 'dashboard':
                loadDashboardStats();
                loadRecentActivity();
                break;
            case 'manage-posts':
                loadPostsTable();
                setupTableSearch();
                break;
            case 'manage-gallery':
                loadGalleryManage();
                break;
            case 'manage-videos':
                loadVideosManage();
                break;
            case 'profile':
                loadProfileSettings();
                break;
        }
        
        // Scroll to top of section
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Setup admin file uploads
function setupAdminFileUploads() {
    // Post form upload
    const adminUploadArea = document.getElementById('adminUploadArea');
    const adminFileUpload = document.getElementById('adminFileUpload');
    
    if (adminUploadArea && adminFileUpload) {
        // Click to upload
        adminUploadArea.addEventListener('click', function(e) {
            if (AdminState.isUploading) return;
            adminFileUpload.click();
        });
        
        // Drag and drop
        adminUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (AdminState.isUploading) return;
            adminUploadArea.style.borderColor = 'var(--accent-color)';
            adminUploadArea.style.background = 'rgba(0, 100, 0, 0.1)';
        });
        
        adminUploadArea.addEventListener('dragleave', () => {
            adminUploadArea.style.borderColor = 'var(--primary-color)';
            adminUploadArea.style.background = 'rgba(0, 100, 0, 0.05)';
        });
        
        adminUploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            adminUploadArea.style.borderColor = 'var(--primary-color)';
            adminUploadArea.style.background = 'rgba(0, 100, 0, 0.05)';
            
            if (AdminState.isUploading || !e.dataTransfer.files.length) return;
            
            handleAdminFileUpload(e.dataTransfer.files[0]);
        });
        
        // File input change
        adminFileUpload.addEventListener('change', function(e) {
            if (AdminState.isUploading || !e.target.files[0]) return;
            handleAdminFileUpload(e.target.files[0]);
        });
    }
    
    // Gallery upload
    const adminGalleryUploadBtn = document.getElementById('adminGalleryUploadBtn');
    const adminGalleryUpload = document.getElementById('adminGalleryUpload');
    
    if (adminGalleryUploadBtn && adminGalleryUpload) {
        adminGalleryUploadBtn.addEventListener('click', () => {
            if (AdminState.isUploading) return;
            adminGalleryUpload.click();
        });
        
        adminGalleryUpload.addEventListener('change', function(e) {
            if (AdminState.isUploading || !e.target.files.length) return;
            handleMultipleAdminUpload(e.target.files, 'gallery');
        });
    }
    
    // Videos upload
    const adminVideosUploadBtn = document.getElementById('adminVideosUploadBtn');
    const adminVideosUpload = document.getElementById('adminVideosUpload');
    
    if (adminVideosUploadBtn && adminVideosUpload) {
        adminVideosUploadBtn.addEventListener('click', () => {
            if (AdminState.isUploading) return;
            adminVideosUpload.click();
        });
        
        adminVideosUpload.addEventListener('change', function(e) {
            if (AdminState.isUploading || !e.target.files.length) return;
            handleMultipleAdminUpload(e.target.files, 'videos');
        });
    }
    
    // YouTube video button
    const addYoutubeVideoBtn = document.getElementById('addYoutubeVideoBtn');
    if (addYoutubeVideoBtn) {
        addYoutubeVideoBtn.addEventListener('click', function() {
            showAddYouTubeModal();
        });
    }
    
    // Profile image upload
    const uploadProfileBtn = document.getElementById('uploadProfileBtn');
    const profileImageUpload = document.getElementById('profileImageUpload');
    const removeProfileBtn = document.getElementById('removeProfileBtn');
    
    if (uploadProfileBtn && profileImageUpload) {
        uploadProfileBtn.addEventListener('click', () => profileImageUpload.click());
        
        profileImageUpload.addEventListener('change', function(e) {
            if (e.target.files[0]) {
                handleProfileImageUpload(e.target.files[0]);
            }
        });
    }
    
    if (removeProfileBtn) {
        removeProfileBtn.addEventListener('click', function() {
            showConfirmationModal('Remove Profile Picture', 
                'Are you sure you want to remove your profile picture?', 
                function() {
                    localStorage.removeItem('dosunmu_profile');
                    const preview = document.getElementById('profileImagePreview');
                    if (preview) {
                        preview.innerHTML = `<i class="fas fa-user"></i>`;
                    }
                    showToast('Success', 'Profile picture removed', 'success');
                }
            );
        });
    }
}

// Handle admin file upload with progress
function handleAdminFileUpload(file) {
    if (AdminState.isUploading) {
        showToast('Upload in Progress', 'Please wait for current upload to complete', 'warning');
        return;
    }
    
    // Validate file
    if (!file.type.match('image.*') && !file.type.match('video.*')) {
        showToast('Invalid File', 'Please upload only images or videos', 'error');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        showToast('File Too Large', 'File size must be less than 10MB', 'error');
        return;
    }
    
    AdminState.isUploading = true;
    
    // Show progress bar
    const progressBar = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    if (progressBar) {
        progressBar.style.display = 'flex';
        progressFill.style.width = '0%';
        progressText.textContent = '0%';
    }
    
    // Simulate progress for better UX (actual file reading is fast)
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 5;
        if (progress > 90) {
            clearInterval(progressInterval);
        }
        if (progressFill && progressText) {
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${progress}%`;
        }
    }, 50);
    
    const reader = new FileReader();
    
    reader.onloadstart = function() {
        showToast('Upload Started', `Uploading ${file.name}...`, 'info');
    };
    
    reader.onprogress = function(e) {
        if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            if (progressFill && progressText) {
                progressFill.style.width = `${percent}%`;
                progressText.textContent = `${percent}%`;
            }
        }
    };
    
    reader.onload = function(e) {
        clearInterval(progressInterval);
        
        // Complete progress
        if (progressFill && progressText) {
            progressFill.style.width = '100%';
            progressText.textContent = '100%';
        }
        
        // Clear previous uploads
        AdminState.uploadedFiles = [];
        
        // Create preview item
        const isImage = file.type.startsWith('image/');
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.dataset.fileName = file.name;
        
        if (isImage) {
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview" loading="lazy">
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)" aria-label="Remove preview">&times;</button>
            `;
        } else {
            previewItem.innerHTML = `
                <video src="${e.target.result}" controls></video>
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)" aria-label="Remove preview">&times;</button>
            `;
        }
        
        // Add to preview container
        const uploadPreview = document.getElementById('adminUploadPreview');
        if (uploadPreview) {
            uploadPreview.innerHTML = '';
            uploadPreview.appendChild(previewItem);
        }
        
        // Store file data
        AdminState.uploadedFiles.push({
            name: file.name,
            type: isImage ? 'image' : 'video',
            data: e.target.result,
            size: file.size,
            file: file // Store original file object for potential re-upload
        });
        
        // Hide URL input
        const urlInputGroup = document.getElementById('adminUrlInputGroup');
        if (urlInputGroup) {
            urlInputGroup.style.display = 'none';
        }
        
        // Update post type based on file
        const postTypeSelect = document.getElementById('adminPostType');
        if (postTypeSelect) {
            postTypeSelect.value = isImage ? 'photo' : 'video';
        }
        
        // Hide progress bar after delay
        setTimeout(() => {
            if (progressBar) {
                progressBar.style.display = 'none';
            }
            AdminState.isUploading = false;
        }, 500);
        
        showToast('Upload Complete', `${file.name} uploaded successfully`, 'success');
    };
    
    reader.onerror = function() {
        clearInterval(progressInterval);
        AdminState.isUploading = false;
        
        if (progressBar) {
            progressBar.style.display = 'none';
        }
        
        showToast('Upload Failed', 'Error reading file. Please try again.', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Handle multiple file upload for gallery/videos
function handleMultipleAdminUpload(files, type) {
    if (AdminState.isUploading) {
        showToast('Upload in Progress', 'Please wait for current upload to complete', 'warning');
        return;
    }
    
    const validFiles = Array.from(files).filter(file => {
        if (type === 'gallery' && !file.type.startsWith('image/')) return false;
        if (type === 'videos' && !file.type.startsWith('video/')) return false;
        if (file.size > 10 * 1024 * 1024) return false;
        return true;
    });
    
    if (validFiles.length === 0) {
        showToast('Invalid Files', `Please upload only ${type === 'gallery' ? 'images' : 'videos'} less than 10MB`, 'error');
        return;
    }
    
    AdminState.isUploading = true;
    let uploadedCount = 0;
    const totalFiles = validFiles.length;
    
    // Show batch upload progress
    showToast('Batch Upload', `Uploading ${totalFiles} ${type === 'gallery' ? 'image(s)' : 'video(s)'}...`, 'info');
    
    validFiles.forEach((file, index) => {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            const item = {
                id: Date.now() + index,
                type: type === 'gallery' ? 'photo' : 'video',
                title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                description: `Uploaded ${new Date().toLocaleDateString()}`,
                mediaUrl: e.target.result,
                tags: type === 'gallery' ? 'personal' : 'highlight',
                date: new Date().toISOString().split('T')[0],
                published: true,
                uploaded: true
            };
            
            if (type === 'gallery') {
                AdminState.gallery.unshift(item);
                localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
            } else {
                AdminState.videos.unshift(item);
                localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
            }
            
            uploadedCount++;
            
            if (uploadedCount === totalFiles) {
                AdminState.isUploading = false;
                showToast('Success', `Uploaded ${uploadedCount} ${type === 'gallery' ? 'image(s)' : 'video(s)'}`, 'success');
                
                // Reload the manage section
                if (type === 'gallery') {
                    loadGalleryManage();
                } else {
                    loadVideosManage();
                }
            }
        };
        
        reader.onerror = function() {
            uploadedCount++;
            if (uploadedCount === totalFiles) {
                AdminState.isUploading = false;
                showToast('Upload Complete', `Uploaded ${uploadedCount - 1} of ${totalFiles} files. Some files failed.`, 'warning');
                
                if (type === 'gallery') {
                    loadGalleryManage();
                } else {
                    loadVideosManage();
                }
            }
        };
        
        // Add small delay between files to prevent overwhelming the browser
        setTimeout(() => {
            reader.readAsDataURL(file);
        }, index * 100);
    });
}

// Handle profile image upload
function handleProfileImageUpload(file) {
    if (!file.type.startsWith('image/')) {
        showToast('Invalid File', 'Please upload only images', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit for profile
        showToast('File Too Large', 'Profile image must be less than 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        // Save to localStorage
        localStorage.setItem('dosunmu_profile', e.target.result);
        
        // Update preview
        const preview = document.getElementById('profileImagePreview');
        if (preview) {
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Profile Picture" loading="lazy">
            `;
        }
        
        showToast('Success', 'Profile picture updated', 'success');
    };
    
    reader.onerror = function() {
        showToast('Upload Failed', 'Error reading file. Please try again.', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Remove admin preview item
function removeAdminPreviewItem(button) {
    const previewItem = button.closest('.preview-item');
    if (!previewItem) return;
    
    const fileName = previewItem.dataset.fileName;
    
    // Remove from uploaded files
    AdminState.uploadedFiles = AdminState.uploadedFiles.filter(file => file.name !== fileName);
    
    // Remove from DOM
    previewItem.remove();
    
    // Show URL input if no files uploaded
    if (AdminState.uploadedFiles.length === 0) {
        const urlInputGroup = document.getElementById('adminUrlInputGroup');
        if (urlInputGroup) {
            urlInputGroup.style.display = 'block';
        }
    }
    
    // Clear file input
    const fileInput = document.getElementById('adminFileUpload');
    if (fileInput) {
        fileInput.value = '';
    }
}

// Setup admin forms
function setupAdminForms() {
    // Post form
    const adminPostForm = document.getElementById('adminPostForm');
    if (adminPostForm) {
        // Set today's date
        const postDateInput = document.getElementById('adminPostDate');
        if (postDateInput) {
            const today = new Date().toISOString().split('T')[0];
            postDateInput.value = today;
        }
        
        // Toggle URL input based on post type
        const postTypeSelect = document.getElementById('adminPostType');
        if (postTypeSelect) {
            postTypeSelect.addEventListener('change', function() {
                const urlInputGroup = document.getElementById('adminUrlInputGroup');
                if (this.value === 'update') {
                    if (urlInputGroup) urlInputGroup.style.display = 'none';
                } else if (AdminState.uploadedFiles.length === 0) {
                    if (urlInputGroup) urlInputGroup.style.display = 'block';
                }
            });
        }
        
        // Form submission
        adminPostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (AdminState.isUploading) {
                showToast('Please Wait', 'File upload in progress', 'warning');
                return;
            }
            
            // Get form values
            const postType = document.getElementById('adminPostType').value;
            const title = document.getElementById('adminPostTitle').value.trim();
            const description = document.getElementById('adminPostDescription').value.trim();
            const mediaUrl = document.getElementById('adminPostMedia').value.trim();
            const tags = document.getElementById('adminPostTags').value;
            const date = document.getElementById('adminPostDate').value;
            const status = document.getElementById('adminPostStatus').value;
            
            // Validate required fields
            if (!title) {
                showToast('Validation Error', 'Post title is required', 'error');
                document.getElementById('adminPostTitle').focus();
                return;
            }
            
            if (!date) {
                showToast('Validation Error', 'Date is required', 'error');
                document.getElementById('adminPostDate').focus();
                return;
            }
            
            // Check if we have uploaded files or URL for media posts
            let finalMediaUrl = mediaUrl;
            
            if (postType !== 'update') {
                if (AdminState.uploadedFiles.length > 0) {
                    // Use the first uploaded file
                    finalMediaUrl = AdminState.uploadedFiles[0].data;
                } else if (!mediaUrl && postType !== 'update') {
                    showToast('Validation Error', 'Please upload a file or enter a URL for media posts', 'error');
                    return;
                }
            }
            
            // Create post object
            const newPost = {
                id: Date.now() + Math.random(),
                type: postType,
                title: title,
                description: description,
                mediaUrl: finalMediaUrl,
                tags: tags,
                date: date,
                published: status === 'published',
                createdAt: new Date().toISOString(),
                isUploaded: AdminState.uploadedFiles.length > 0
            };
            
            // Add to posts array
            AdminState.posts.unshift(newPost);
            
            // Update storage
            localStorage.setItem('dosunmu_posts', JSON.stringify(AdminState.posts));
            
            // Update gallery if it's a photo
            if (postType === 'photo') {
                const galleryItem = {
                    id: newPost.id,
                    type: 'photo',
                    title: title,
                    description: description,
                    mediaUrl: finalMediaUrl,
                    tags: tags,
                    date: date,
                    published: newPost.published,
                    isUploaded: newPost.isUploaded
                };
                
                AdminState.gallery.unshift(galleryItem);
                localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
            }
            
            // Update videos if it's a video
            if (postType === 'video') {
                const videoItem = {
                    id: newPost.id,
                    type: 'video',
                    title: title,
                    description: description,
                    mediaUrl: finalMediaUrl,
                    tags: tags,
                    date: date,
                    published: newPost.published,
                    isUploaded: newPost.isUploaded
                };
                
                AdminState.videos.unshift(videoItem);
                localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
            }
            
            // Show success message
            showToast('Success', `Post "${title}" created successfully!`, 'success');
            
            // Reset form
            adminPostForm.reset();
            AdminState.uploadedFiles = [];
            const uploadPreview = document.getElementById('adminUploadPreview');
            if (uploadPreview) uploadPreview.innerHTML = '';
            
            const urlInputGroup = document.getElementById('adminUrlInputGroup');
            if (urlInputGroup) urlInputGroup.style.display = 'block';
            
            if (postDateInput) {
                const today = new Date().toISOString().split('T')[0];
                postDateInput.value = today;
            }
            
            // Clear preview
            const previewContent = document.getElementById('adminPreviewContent');
            if (previewContent) {
                previewContent.innerHTML = '<p>Your post preview will appear here</p>';
            }
            
            // Clear file input
            const fileInput = document.getElementById('adminFileUpload');
            if (fileInput) fileInput.value = '';
            
            // Reload posts table
            loadPostsTable();
            
            // Switch to manage posts section
            const navLinks = document.querySelectorAll('.admin-nav-link');
            navLinks.forEach(l => l.classList.remove('active'));
            const managePostsLink = document.querySelector('.admin-nav-link[data-section="manage-posts"]');
            if (managePostsLink) {
                managePostsLink.classList.add('active');
                switchAdminSection('manage-posts');
            }
        });
        
        // Preview button
        const adminPreviewBtn = document.getElementById('adminPreviewBtn');
        if (adminPreviewBtn) {
            adminPreviewBtn.addEventListener('click', function() {
                // Get form values
                const postType = document.getElementById('adminPostType').value;
                const title = document.getElementById('adminPostTitle').value || 'Sample Title';
                const description = document.getElementById('adminPostDescription').value || 'Sample description...';
                const mediaUrl = document.getElementById('adminPostMedia').value;
                const tags = document.getElementById('adminPostTags').value;
                const date = document.getElementById('adminPostDate').value || new Date().toISOString().split('T')[0];
                
                // Check for uploaded files
                let previewMedia = mediaUrl;
                
                if (AdminState.uploadedFiles.length > 0 && postType !== 'update') {
                    previewMedia = AdminState.uploadedFiles[0].data;
                }
                
                // Generate preview
                const previewHTML = generateMediaPreview({
                    type: postType,
                    title: title,
                    description: description,
                    mediaUrl: previewMedia,
                    tags: tags,
                    date: date
                });
                
                // Display preview
                const previewContent = document.getElementById('adminPreviewContent');
                if (previewContent) {
                    previewContent.innerHTML = previewHTML;
                }
            });
        }
        
        // Form reset
        adminPostForm.addEventListener('reset', function() {
            AdminState.uploadedFiles = [];
            const uploadPreview = document.getElementById('adminUploadPreview');
            if (uploadPreview) uploadPreview.innerHTML = '';
            
            const urlInputGroup = document.getElementById('adminUrlInputGroup');
            if (urlInputGroup) urlInputGroup.style.display = 'block';
            
            if (postDateInput) {
                const today = new Date().toISOString().split('T')[0];
                postDateInput.value = today;
            }
            
            // Clear file input
            const fileInput = document.getElementById('adminFileUpload');
            if (fileInput) fileInput.value = '';
        });
    }
    
    // Profile info form
    const profileInfoForm = document.getElementById('profileInfoForm');
    if (profileInfoForm) {
        profileInfoForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Save profile info
            const profileData = {
                name: document.getElementById('playerName').value.trim(),
                hometown: document.getElementById('playerHometown').value.trim(),
                club: document.getElementById('playerClub').value.trim(),
                position: document.getElementById('playerPosition').value.trim(),
                competitions: document.getElementById('playerCompetitions').value.trim(),
                bio: document.getElementById('playerBio').value.trim()
            };
            
            // Validate
            const requiredFields = ['name', 'hometown', 'club', 'position', 'competitions', 'bio'];
            for (const field of requiredFields) {
                if (!profileData[field]) {
                    showToast('Validation Error', `Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`, 'error');
                    document.getElementById(`player${field.charAt(0).toUpperCase() + field.slice(1)}`).focus();
                    return;
                }
            }
            
            localStorage.setItem('dosunmu_profile_info', JSON.stringify(profileData));
            showToast('Success', 'Profile information saved', 'success');
        });
    }
    
    // Admin settings form
    const adminSettingsForm = document.getElementById('adminSettingsForm');
    if (adminSettingsForm) {
        // Load current credentials
        const adminUsername = document.getElementById('adminUsername');
        if (adminUsername) {
            adminUsername.value = AdminState.adminCredentials.username;
        }
        
        // Form submission
        adminSettingsForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('adminUsername').value.trim();
            const password = document.getElementById('adminPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (!username || !password) {
                showToast('Validation Error', 'Please fill in all fields', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showToast('Error', 'Passwords do not match', 'error');
                document.getElementById('confirmPassword').focus();
                return;
            }
            
            if (password.length < 6) {
                showToast('Error', 'Password must be at least 6 characters', 'error');
                document.getElementById('adminPassword').focus();
                return;
            }
            
            // Update credentials
            AdminState.adminCredentials = {
                username: username,
                password: password
            };
            
            // Save to localStorage
            localStorage.setItem('admin_credentials', JSON.stringify(AdminState.adminCredentials));
            
            showToast('Success', 'Admin credentials updated', 'success');
            
            // Clear password fields
            document.getElementById('adminPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        });
    }
}

// Setup quick actions
function setupQuickActions() {
    // Add YouTube video modal
    const addYoutubeVideoBtn = document.getElementById('addYoutubeVideoBtn');
    if (addYoutubeVideoBtn) {
        addYoutubeVideoBtn.addEventListener('click', showAddYouTubeModal);
    }
}

// Setup table search
function setupTableSearch() {
    const postSearch = document.getElementById('postSearch');
    if (postSearch) {
        let searchTimeout;
        postSearch.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                loadPostsTable();
            }, 300); // Debounce search
        });
    }
    
    const postFilter = document.getElementById('postFilter');
    if (postFilter) {
        postFilter.addEventListener('change', loadPostsTable);
    }
    
    const galleryFilter = document.getElementById('galleryFilter');
    if (galleryFilter) {
        galleryFilter.addEventListener('change', loadGalleryManage);
    }
}

// Setup admin modal
function setupAdminModal() {
    const modal = document.getElementById('confirmationModal');
    if (!modal) return;
    
    const closeBtn = modal.querySelector('.modal-close');
    const cancelBtn = document.getElementById('modalCancelBtn');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    
    // Close modal
    const closeModal = () => {
        modal.style.display = 'none';
        document.body.classList.remove('modal-open');
        AdminState.pendingAction = null;
    };
    
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    // Confirm action
    confirmBtn.addEventListener('click', function() {
        if (AdminState.pendingAction && typeof AdminState.pendingAction === 'function') {
            AdminState.pendingAction();
        }
        closeModal();
    });
    
    // Close when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Close with ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });
}

// Show confirmation modal
function showConfirmationModal(title, message, confirmCallback) {
    const modal = document.getElementById('confirmationModal');
    const titleEl = document.getElementById('modalConfirmTitle');
    const messageEl = document.getElementById('modalConfirmMessage');
    
    if (!modal || !titleEl || !messageEl) return;
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    AdminState.pendingAction = confirmCallback;
    
    modal.style.display = 'block';
    document.body.classList.add('modal-open');
}

// Show add YouTube modal
function showAddYouTubeModal() {
    const youtubeUrl = prompt('Enter YouTube Video URL:');
    if (!youtubeUrl) return;
    
    const youtubeId = extractYouTubeId(youtubeUrl);
    if (!youtubeId) {
        showToast('Error', 'Invalid YouTube URL', 'error');
        return;
    }
    
    const title = prompt('Enter video title:', 'YouTube Video');
    if (!title) return;
    
    const description = prompt('Enter video description:', '');
    const category = prompt('Enter category (match/training/personal/highlight/achievement):', 'highlight');
    
    const videoItem = {
        id: Date.now(),
        type: 'video',
        title: title.trim(),
        description: description ? description.trim() : '',
        mediaUrl: youtubeUrl,
        tags: category || 'highlight',
        date: new Date().toISOString().split('T')[0],
        published: true,
        isUploaded: false
    };
    
    AdminState.videos.unshift(videoItem);
    localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
    
    showToast('Success', 'YouTube video added', 'success');
    loadVideosManage();
}

// Setup toast notifications
function setupToast() {
    const toast = document.getElementById('notificationToast');
    if (!toast) return;
    
    const closeBtn = toast.querySelector('.toast-close');
    
    closeBtn.addEventListener('click', function() {
        toast.classList.remove('show');
    });
    
    // Auto-hide after 5 seconds
    toast.addEventListener('animationend', function() {
        if (toast.classList.contains('show')) {
            setTimeout(() => {
                toast.classList.remove('show');
            }, 5000);
        }
    });
}

// Show toast notification
function showToast(title, message, type = 'info') {
    const toast = document.getElementById('notificationToast');
    if (!toast) return;
    
    const icon = toast.querySelector('.toast-icon');
    const titleEl = toast.querySelector('.toast-title');
    const textEl = toast.querySelector('.toast-text');
    
    // Set content
    titleEl.textContent = title;
    textEl.textContent = message;
    
    // Set icon based on type
    let iconClass = '';
    switch(type) {
        case 'success':
            iconClass = 'fas fa-check-circle';
            break;
        case 'error':
            iconClass = 'fas fa-exclamation-circle';
            break;
        case 'warning':
            iconClass = 'fas fa-exclamation-triangle';
            break;
        default:
            iconClass = 'fas fa-info-circle';
    }
    
    icon.className = `toast-icon ${iconClass}`;
    toast.className = `toast toast-${type} show`;
}

// Load admin data
function loadAdminData() {
    try {
        // Load posts
        const savedPosts = localStorage.getItem('dosunmu_posts');
        if (savedPosts) {
            AdminState.posts = JSON.parse(savedPosts) || [];
        }
        
        // Load gallery
        const savedGallery = localStorage.getItem('dosunmu_gallery');
        if (savedGallery) {
            AdminState.gallery = JSON.parse(savedGallery) || [];
        }
        
        // Load videos
        const savedVideos = localStorage.getItem('dosunmu_videos');
        if (savedVideos) {
            AdminState.videos = JSON.parse(savedVideos) || [];
        }
    } catch (error) {
        console.error('Error loading admin data:', error);
        showToast('Data Error', 'Could not load saved data', 'error');
        
        // Initialize empty arrays if data is corrupted
        AdminState.posts = [];
        AdminState.gallery = [];
        AdminState.videos = [];
        
        // Save empty arrays to fix corrupted data
        localStorage.setItem('dosunmu_posts', JSON.stringify([]));
        localStorage.setItem('dosunmu_gallery', JSON.stringify([]));
        localStorage.setItem('dosunmu_videos', JSON.stringify([]));
    }
}

// Load dashboard stats
function loadDashboardStats() {
    // Total posts
    const totalPosts = document.getElementById('totalPosts');
    if (totalPosts) {
        totalPosts.textContent = AdminState.posts.length;
    }
    
    // Total gallery items
    const totalGallery = document.getElementById('totalGallery');
    if (totalGallery) {
        totalGallery.textContent = AdminState.gallery.length;
    }
    
    // Total videos
    const totalVideos = document.getElementById('totalVideos');
    if (totalVideos) {
        totalVideos.textContent = AdminState.videos.length;
    }
    
    // Published count
    const publishedCount = document.getElementById('publishedCount');
    if (publishedCount) {
        const publishedPosts = AdminState.posts.filter(p => p.published).length;
        const publishedGallery = AdminState.gallery.filter(g => g.published).length;
        const publishedVideos = AdminState.videos.filter(v => v.published).length;
        publishedCount.textContent = publishedPosts + publishedGallery + publishedVideos;
    }
}

// Load recent activity
function loadRecentActivity() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    // Combine all items
    const allItems = [
        ...AdminState.posts.map(p => ({ ...p, itemType: 'post' })),
        ...AdminState.gallery.map(g => ({ ...g, itemType: 'gallery' })),
        ...AdminState.videos.map(v => ({ ...v, itemType: 'video' }))
    ];
    
    // Sort by creation date (newest first)
    allItems.sort((a, b) => {
        const dateA = a.createdAt || a.date;
        const dateB = b.createdAt || b.date;
        return new Date(dateB) - new Date(dateA);
    });
    
    // Get latest 5
    const recentItems = allItems.slice(0, 5);
    
    let activityHTML = '';
    
    if (recentItems.length === 0) {
        activityHTML = '<p class="empty-activity">No recent activity</p>';
    } else {
        recentItems.forEach(item => {
            let icon = '';
            let action = '';
            
            switch(item.itemType) {
                case 'post':
                    icon = 'fas fa-newspaper';
                    action = 'Post created';
                    break;
                case 'gallery':
                    icon = 'fas fa-image';
                    action = 'Image added to gallery';
                    break;
                case 'video':
                    icon = 'fas fa-video';
                    action = 'Video uploaded';
                    break;
            }
            
            activityHTML += `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="${icon}"></i>
                    </div>
                    <div class="activity-details">
                        <h4>${item.title}</h4>
                        <p>${action} • ${formatDate(item.date)}</p>
                    </div>
                </div>
            `;
        });
    }
    
    activityList.innerHTML = activityHTML;
}

// Load posts table
function loadPostsTable() {
    const tableBody = document.getElementById('postsTableBody');
    if (!tableBody) return;
    
    const searchTerm = document.getElementById('postSearch')?.value.toLowerCase() || '';
    const filter = document.getElementById('postFilter')?.value || 'all';
    
    // Filter posts
    let filteredPosts = AdminState.posts;
    
    if (searchTerm) {
        filteredPosts = filteredPosts.filter(post => 
            (post.title && post.title.toLowerCase().includes(searchTerm)) || 
            (post.description && post.description.toLowerCase().includes(searchTerm))
        );
    }
    
    if (filter !== 'all') {
        if (filter === 'published' || filter === 'draft') {
            filteredPosts = filteredPosts.filter(post => 
                (filter === 'published' && post.published) || 
                (filter === 'draft' && !post.published)
            );
        } else {
            filteredPosts = filteredPosts.filter(post => post.type === filter);
        }
    }
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredPosts.length / AdminState.itemsPerPage);
    const currentPage = AdminState.currentPage.posts;
    const startIndex = (currentPage - 1) * AdminState.itemsPerPage;
    const endIndex = startIndex + AdminState.itemsPerPage;
    const pagePosts = filteredPosts.slice(startIndex, endIndex);
    
    // Generate table rows
    let tableHTML = '';
    
    if (pagePosts.length === 0) {
        tableHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    <i class="fas fa-inbox"></i>
                    <p>No posts found</p>
                </td>
            </tr>
        `;
    } else {
        pagePosts.forEach(post => {
            tableHTML += `
                <tr>
                    <td><strong>${post.title || 'Untitled'}</strong></td>
                    <td>${post.type ? post.type.charAt(0).toUpperCase() + post.type.slice(1) : 'Unknown'}</td>
                    <td>${post.tags || 'Uncategorized'}</td>
                    <td>${formatDate(post.date)}</td>
                    <td><span class="status-badge status-${post.published ? 'published' : 'draft'}">${post.published ? 'Published' : 'Draft'}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn-small btn-edit" onclick="editPost(${post.id})" title="Edit" aria-label="Edit post">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn-small btn-toggle" onclick="togglePostStatus(${post.id})" title="${post.published ? 'Unpublish' : 'Publish'}" aria-label="${post.published ? 'Unpublish' : 'Publish'} post">
                                <i class="fas fa-${post.published ? 'eye-slash' : 'eye'}"></i>
                            </button>
                            <button class="action-btn-small btn-delete" onclick="deletePost(${post.id})" title="Delete" aria-label="Delete post">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }
    
    tableBody.innerHTML = tableHTML;
    
    // Update pagination
    updatePagination('posts', totalPages);
}

// Load gallery management
function loadGalleryManage() {
    const container = document.getElementById('galleryManageContainer');
    if (!container) return;
    
    const filter = document.getElementById('galleryFilter')?.value || 'all';
    
    // Filter gallery items
    let filteredGallery = AdminState.gallery;
    
    if (filter !== 'all') {
        filteredGallery = filteredGallery.filter(item => item.tags === filter);
    }
    
    // Calculate pagination
    const totalPages = Math.ceil(filteredGallery.length / AdminState.itemsPerPage);
    const currentPage = AdminState.currentPage.gallery;
    const startIndex = (currentPage - 1) * AdminState.itemsPerPage;
    const endIndex = startIndex + AdminState.itemsPerPage;
    const pageItems = filteredGallery.slice(startIndex, endIndex);
    
    // Generate gallery items
    let galleryHTML = '';
    
    if (pageItems.length === 0) {
        galleryHTML = `
            <div class="empty-gallery">
                <i class="fas fa-images"></i>
                <p>No gallery items found</p>
            </div>
        `;
    } else {
        pageItems.forEach(item => {
            galleryHTML += `
                <div class="manage-item">
                    <img src="${item.mediaUrl}" alt="${item.title || 'Gallery image'}" 
                         loading="lazy"
                         onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
                    <div class="manage-item-info">
                        <div class="manage-item-title">${item.title || 'Untitled'}</div>
                        <div class="manage-item-meta">
                            <span>${item.tags || 'Uncategorized'}</span>
                            <span>${formatDate(item.date)}</span>
                        </div>
                        <div class="manage-item-actions">
                            <button class="action-btn-small btn-toggle" onclick="toggleGalleryStatus(${item.id})" title="${item.published ? 'Unpublish' : 'Publish'}" aria-label="${item.published ? 'Unpublish' : 'Publish'} image">
                                <i class="fas fa-${item.published ? 'eye-slash' : 'eye'}"></i>
                            </button>
                            <button class="action-btn-small btn-delete" onclick="deleteGalleryItem(${item.id})" title="Delete" aria-label="Delete image">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    container.innerHTML = galleryHTML;
    
    // Update pagination
    updatePagination('gallery', totalPages);
}

// Load videos management
function loadVideosManage() {
    const container = document.getElementById('videosManageContainer');
    if (!container) return;
    
    // Calculate pagination
    const totalPages = Math.ceil(AdminState.videos.length / AdminState.itemsPerPage);
    const currentPage = AdminState.currentPage.videos;
    const startIndex = (currentPage - 1) * AdminState.itemsPerPage;
    const endIndex = startIndex + AdminState.itemsPerPage;
    const pageItems = AdminState.videos.slice(startIndex, endIndex);
    
    // Generate video items
    let videosHTML = '';
    
    if (pageItems.length === 0) {
        videosHTML = `
            <div class="empty-videos">
                <i class="fas fa-video"></i>
                <p>No videos found</p>
            </div>
        `;
    } else {
        pageItems.forEach(item => {
            const isYouTube = item.mediaUrl && (item.mediaUrl.includes('youtube') || item.mediaUrl.includes('youtu.be'));
            let thumbnail = '';
            
            if (isYouTube) {
                const youtubeId = extractYouTubeId(item.mediaUrl);
                thumbnail = youtubeId ? 
                    `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : 
                    'https://via.placeholder.com/300x200?text=Video+Thumbnail';
            } else {
                thumbnail = item.mediaUrl || 'https://via.placeholder.com/300x200?text=Video+Thumbnail';
            }
            
            videosHTML += `
                <div class="manage-item">
                    <img src="${thumbnail}" 
                         alt="${item.title || 'Video'}"
                         loading="lazy"
                         onerror="this.src='https://via.placeholder.com/300x200?text=Video+Thumbnail'">
                    <div class="manage-item-info">
                        <div class="manage-item-title">${item.title || 'Untitled Video'}</div>
                        <div class="manage-item-meta">
                            <span>${item.tags || 'Uncategorized'}</span>
                            <span>${formatDate(item.date)}</span>
                        </div>
                        <div class="manage-item-actions">
                            <button class="action-btn-small btn-toggle" onclick="toggleVideoStatus(${item.id})" title="${item.published ? 'Unpublish' : 'Publish'}" aria-label="${item.published ? 'Unpublish' : 'Publish'} video">
                                <i class="fas fa-${item.published ? 'eye-slash' : 'eye'}"></i>
                            </button>
                            <button class="action-btn-small btn-delete" onclick="deleteVideo(${item.id})" title="Delete" aria-label="Delete video">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
    }
    
    container.innerHTML = videosHTML;
    
    // Update pagination
    updatePagination('videos', totalPages);
}

// Load profile settings
function loadProfileSettings() {
    // Load saved profile info
    const savedProfile = localStorage.getItem('dosunmu_profile_info');
    if (savedProfile) {
        try {
            const profileData = JSON.parse(savedProfile);
            
            document.getElementById('playerName').value = profileData.name || 'Dosunmu Abdulqadri';
            document.getElementById('playerHometown').value = profileData.hometown || 'Ilorin, Kwara State';
            document.getElementById('playerClub').value = profileData.club || 'Telu FC Iwo, Osun State';
            document.getElementById('playerPosition').value = profileData.position || 'Forward / Winger';
            document.getElementById('playerCompetitions').value = profileData.competitions || 'Amateur 1 League & Federation Cup of Nigeria';
            document.getElementById('playerBio').value = profileData.bio || '';
        } catch (e) {
            console.error('Error loading profile data:', e);
        }
    }
    
    // Load profile image
    const savedProfileImage = localStorage.getItem('dosunmu_profile');
    const profileImagePreview = document.getElementById('profileImagePreview');
    if (savedProfileImage && profileImagePreview) {
        profileImagePreview.innerHTML = `
            <img src="${savedProfileImage}" alt="Profile Picture" loading="lazy">
        `;
    }
}

// Update pagination
function updatePagination(type, totalPages) {
    const paginationId = `${type}Pagination`;
    const pagination = document.getElementById(paginationId);
    if (!pagination || totalPages <= 1) {
        if (pagination) pagination.innerHTML = '';
        return;
    }
    
    const currentPage = AdminState.currentPage[type];
    let paginationHTML = '';
    
    // Previous button
    if (currentPage > 1) {
        paginationHTML += `
            <button class="pagination-btn" onclick="changePage('${type}', ${currentPage - 1})" aria-label="Previous page">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
    }
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    // First page
    if (startPage > 1) {
        paginationHTML += `
            <button class="pagination-btn" onclick="changePage('${type}', 1)">1</button>
            ${startPage > 2 ? '<span class="pagination-dots">...</span>' : ''}
        `;
    }
    
    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="changePage('${type}', ${i})">
                ${i}
            </button>
        `;
    }
    
    // Last page
    if (endPage < totalPages) {
        paginationHTML += `
            ${endPage < totalPages - 1 ? '<span class="pagination-dots">...</span>' : ''}
            <button class="pagination-btn" onclick="changePage('${type}', ${totalPages})">${totalPages}</button>
        `;
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHTML += `
            <button class="pagination-btn" onclick="changePage('${type}', ${currentPage + 1})" aria-label="Next page">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;
    }
    
    pagination.innerHTML = paginationHTML;
}

// Change page
function changePage(type, page) {
    AdminState.currentPage[type] = page;
    
    switch(type) {
        case 'posts':
            loadPostsTable();
            break;
        case 'gallery':
            loadGalleryManage();
            break;
        case 'videos':
            loadVideosManage();
            break;
    }
    
    // Scroll to top of section
    const section = document.getElementById(`manage-${type}`);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Post management functions
function editPost(id) {
    const post = AdminState.posts.find(p => p.id === id);
    if (!post) {
        showToast('Error', 'Post not found', 'error');
        return;
    }
    
    // Switch to create post section
    const navLinks = document.querySelectorAll('.admin-nav-link');
    navLinks.forEach(l => l.classList.remove('active'));
    const createPostLink = document.querySelector('.admin-nav-link[data-section="create-post"]');
    if (createPostLink) {
        createPostLink.classList.add('active');
        switchAdminSection('create-post');
    }
    
    // Fill form
    document.getElementById('adminPostType').value = post.type || 'photo';
    document.getElementById('adminPostTitle').value = post.title || '';
    document.getElementById('adminPostDescription').value = post.description || '';
    document.getElementById('adminPostMedia').value = post.isUploaded ? '' : (post.mediaUrl || '');
    document.getElementById('adminPostTags').value = post.tags || 'personal';
    document.getElementById('adminPostDate').value = post.date || new Date().toISOString().split('T')[0];
    document.getElementById('adminPostStatus').value = post.published ? 'published' : 'draft';
    
    // Handle uploaded files
    if (post.isUploaded && post.mediaUrl) {
        AdminState.uploadedFiles = [{
            name: 'uploaded-file',
            type: post.type === 'photo' ? 'image' : 'video',
            data: post.mediaUrl
        }];
        
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.dataset.fileName = 'uploaded-file';
        
        if (post.type === 'photo') {
            previewItem.innerHTML = `
                <img src="${post.mediaUrl}" alt="Preview" loading="lazy">
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)" aria-label="Remove preview">&times;</button>
            `;
        } else {
            previewItem.innerHTML = `
                <video src="${post.mediaUrl}" controls></video>
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)" aria-label="Remove preview">&times;</button>
            `;
        }
        
        const uploadPreview = document.getElementById('adminUploadPreview');
        if (uploadPreview) {
            uploadPreview.innerHTML = '';
            uploadPreview.appendChild(previewItem);
        }
        
        const urlInputGroup = document.getElementById('adminUrlInputGroup');
        if (urlInputGroup) {
            urlInputGroup.style.display = 'none';
        }
    } else {
        AdminState.uploadedFiles = [];
        const uploadPreview = document.getElementById('adminUploadPreview');
        if (uploadPreview) uploadPreview.innerHTML = '';
        
        const urlInputGroup = document.getElementById('adminUrlInputGroup');
        if (urlInputGroup) {
            urlInputGroup.style.display = post.type === 'update' ? 'none' : 'block';
        }
    }
    
    showToast('Edit Mode', 'Editing post. Update and save changes.', 'info');
}

function togglePostStatus(id) {
    const postIndex = AdminState.posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
        showToast('Error', 'Post not found', 'error');
        return;
    }
    
    AdminState.posts[postIndex].published = !AdminState.posts[postIndex].published;
    localStorage.setItem('dosunmu_posts', JSON.stringify(AdminState.posts));
    
    // Also update in gallery/videos if applicable
    if (AdminState.posts[postIndex].type === 'photo') {
        const galleryIndex = AdminState.gallery.findIndex(g => g.id === id);
        if (galleryIndex !== -1) {
            AdminState.gallery[galleryIndex].published = AdminState.posts[postIndex].published;
            localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
        }
    }
    
    if (AdminState.posts[postIndex].type === 'video') {
        const videoIndex = AdminState.videos.findIndex(v => v.id === id);
        if (videoIndex !== -1) {
            AdminState.videos[videoIndex].published = AdminState.posts[postIndex].published;
            localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
        }
    }
    
    showToast('Success', `Post ${AdminState.posts[postIndex].published ? 'published' : 'unpublished'}`, 'success');
    loadPostsTable();
}

function deletePost(id) {
    showConfirmationModal('Delete Post', 'Are you sure you want to delete this post? This action cannot be undone.', function() {
        AdminState.posts = AdminState.posts.filter(p => p.id !== id);
        localStorage.setItem('dosunmu_posts', JSON.stringify(AdminState.posts));
        
        // Also delete from gallery/videos if applicable
        AdminState.gallery = AdminState.gallery.filter(g => g.id !== id);
        localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
        
        AdminState.videos = AdminState.videos.filter(v => v.id !== id);
        localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
        
        showToast('Success', 'Post deleted successfully', 'success');
        loadPostsTable();
    });
}

// Gallery management functions
function toggleGalleryStatus(id) {
    const itemIndex = AdminState.gallery.findIndex(g => g.id === id);
    if (itemIndex === -1) {
        showToast('Error', 'Gallery item not found', 'error');
        return;
    }
    
    AdminState.gallery[itemIndex].published = !AdminState.gallery[itemIndex].published;
    localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
    
    showToast('Success', `Gallery item ${AdminState.gallery[itemIndex].published ? 'published' : 'unpublished'}`, 'success');
    loadGalleryManage();
}

function deleteGalleryItem(id) {
    showConfirmationModal('Delete Gallery Item', 'Are you sure you want to delete this gallery item? This action cannot be undone.', function() {
        AdminState.gallery = AdminState.gallery.filter(g => g.id !== id);
        localStorage.setItem('dosunmu_gallery', JSON.stringify(AdminState.gallery));
        
        showToast('Success', 'Gallery item deleted successfully', 'success');
        loadGalleryManage();
    });
}

// Video management functions
function toggleVideoStatus(id) {
    const itemIndex = AdminState.videos.findIndex(v => v.id === id);
    if (itemIndex === -1) {
        showToast('Error', 'Video not found', 'error');
        return;
    }
    
    AdminState.videos[itemIndex].published = !AdminState.videos[itemIndex].published;
    localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
    
    showToast('Success', `Video ${AdminState.videos[itemIndex].published ? 'published' : 'unpublished'}`, 'success');
    loadVideosManage();
}

function deleteVideo(id) {
    showConfirmationModal('Delete Video', 'Are you sure you want to delete this video? This action cannot be undone.', function() {
        AdminState.videos = AdminState.videos.filter(v => v.id !== id);
        localStorage.setItem('dosunmu_videos', JSON.stringify(AdminState.videos));
        
        showToast('Success', 'Video deleted successfully', 'success');
        loadVideosManage();
    });
}

// Utility functions
function generateMediaPreview(item) {
    let mediaHTML = '';
    const isImage = item.type === 'photo';
    const isVideo = item.type === 'video';
    
    if (item.mediaUrl && !item.type === 'update') {
        if (isImage) {
            mediaHTML = `<img src="${item.mediaUrl}" alt="${item.title || 'Preview'}" style="width:100%; border-radius:4px; max-height:150px; object-fit:cover;">`;
        } else if (isVideo) {
            const youtubeId = extractYouTubeId(item.mediaUrl);
            if (youtubeId) {
                mediaHTML = `<img src="https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg" alt="${item.title || 'Video'}" style="width:100%; border-radius:4px; max-height:150px; object-fit:cover;">`;
            } else {
                mediaHTML = `<div style="background:#333; color:white; padding:2rem; text-align:center; border-radius:4px; min-height:150px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                    <i class="fas fa-video" style="font-size:2rem;"></i>
                    <p>Video Preview</p>
                </div>`;
            }
        }
    } else {
        mediaHTML = `<div style="background:var(--primary-color); color:white; padding:2rem; text-align:center; border-radius:4px; min-height:150px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <i class="fas fa-newspaper" style="font-size:2rem;"></i>
            <p>Update Post</p>
        </div>`;
    }
    
    return `
        <div style="background:white; border-radius:var(--radius); overflow:hidden; box-shadow:var(--shadow);">
            <div style="min-height:150px; overflow:hidden;">
                ${mediaHTML}
            </div>
            <div style="padding:1rem;">
                <span style="display:inline-block; padding:6px 12px; background:${isImage ? '#4CAF50' : isVideo ? '#FF5722' : '#2196F3'}; color:white; border-radius:20px; font-size:0.8rem; font-weight:600; margin-bottom:0.5rem;">
                    ${item.type ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : 'Post'}
                </span>
                <h4 style="margin:0 0 0.5rem; color:var(--primary-color); font-size:1rem;">${item.title || 'Untitled'}</h4>
                <p style="color:#666; font-size:0.9rem; margin:0 0 1rem; line-height:1.4;">${item.description || 'No description'}</p>
                <div style="display:flex; justify-content:space-between; color:#666; font-size:0.8rem; flex-wrap:wrap; gap:0.5rem;">
                    <span>${item.tags || 'Uncategorized'}</span>
                    <span>${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
}

function extractYouTubeId(url) {
    if (!url) return null;
    
    // Handle various YouTube URL formats
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/watch\?.*v=)([^#&?]{11})/,
        /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]{11}).*/
    ];
    
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            return match[1];
        }
    }
    
    return null;
}

function formatDate(dateString) {
    if (!dateString) return 'Recently';
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Recently';
        
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) {
            const weeks = Math.floor(diffDays / 7);
            return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
        }
        
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    } catch (error) {
        return 'Recently';
    }
}

// Make functions available globally
window.removeAdminPreviewItem = removeAdminPreviewItem;
window.editPost = editPost;
window.togglePostStatus = togglePostStatus;
window.deletePost = deletePost;
window.toggleGalleryStatus = toggleGalleryStatus;
window.deleteGalleryItem = deleteGalleryItem;
window.toggleVideoStatus = toggleVideoStatus;
window.deleteVideo = deleteVideo;
window.changePage = changePage;

// Add CSS for empty states
const emptyStateCSS = `
    .empty-activity,
    .empty-table,
    .empty-gallery,
    .empty-videos {
        text-align: center;
        padding: 2rem;
        color: #666;
    }
    
    .empty-activity i,
    .empty-table i,
    .empty-gallery i,
    .empty-videos i {
        font-size: 2rem;
        color: var(--gray-color);
        margin-bottom: 1rem;
        display: block;
    }
    
    .empty-table {
        grid-column: 1 / -1;
    }
    
    .empty-table td {
        padding: 3rem !important;
    }
    
    .pagination-dots {
        padding: 10px 5px;
        color: #666;
    }
`;

const style = document.createElement('style');
style.textContent = emptyStateCSS;
document.head.appendChild(style);