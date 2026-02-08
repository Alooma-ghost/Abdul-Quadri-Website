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
    pendingAction: null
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
}

// Check login status
function checkLoginStatus() {
    const savedLogin = localStorage.getItem('admin_logged_in');
    const savedCredentials = localStorage.getItem('admin_credentials');
    
    if (savedLogin === 'true' && savedCredentials) {
        AdminState.adminCredentials = JSON.parse(savedCredentials);
        showAdminDashboard();
    }
}

// Setup login
function setupLogin() {
    const loginForm = document.getElementById('loginForm');
    
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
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
        }
    });
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    
    // Load dashboard data
    loadDashboardStats();
    loadRecentActivity();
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
            document.querySelector(`.admin-nav-link[data-section="${sectionId}"]`).classList.add('active');
            
            // Switch section
            switchAdminSection(sectionId);
        });
    });
    
    // Profile update button
    const updateProfileBtn = document.getElementById('updateProfileBtn');
    if (updateProfileBtn) {
        updateProfileBtn.addEventListener('click', function() {
            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelector('.admin-nav-link[data-section="profile"]').classList.add('active');
            switchAdminSection('profile');
        });
    }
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
    }
}

// Setup admin file uploads
function setupAdminFileUploads() {
    // Post form upload
    const adminUploadArea = document.getElementById('adminUploadArea');
    const adminFileUpload = document.getElementById('adminFileUpload');
    
    if (adminUploadArea && adminFileUpload) {
        adminUploadArea.addEventListener('click', () => adminFileUpload.click());
        
        adminUploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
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
            
            if (e.dataTransfer.files.length) {
                handleAdminFileUpload(e.dataTransfer.files[0]);
            }
        });
        
        adminFileUpload.addEventListener('change', function(e) {
            if (e.target.files[0]) {
                handleAdminFileUpload(e.target.files[0]);
            }
        });
    }
    
    // Gallery upload
    const adminGalleryUploadBtn = document.getElementById('adminGalleryUploadBtn');
    const adminGalleryUpload = document.getElementById('adminGalleryUpload');
    
    if (adminGalleryUploadBtn && adminGalleryUpload) {
        adminGalleryUploadBtn.addEventListener('click', () => adminGalleryUpload.click());
        
        adminGalleryUpload.addEventListener('change', function(e) {
            handleMultipleAdminUpload(e.target.files, 'gallery');
        });
    }
    
    // Videos upload
    const adminVideosUploadBtn = document.getElementById('adminVideosUploadBtn');
    const adminVideosUpload = document.getElementById('adminVideosUpload');
    
    if (adminVideosUploadBtn && adminVideosUpload) {
        adminVideosUploadBtn.addEventListener('click', () => adminVideosUpload.click());
        
        adminVideosUpload.addEventListener('change', function(e) {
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
                    document.getElementById('profileImagePreview').innerHTML = `
                        <i class="fas fa-user"></i>
                    `;
                    showToast('Success', 'Profile picture removed', 'success');
                }
            );
        });
    }
}

// Handle admin file upload
function handleAdminFileUpload(file) {
    if (!file.type.match('image.*') && !file.type.match('video.*')) {
        showToast('Invalid File', 'Please upload only images or videos', 'error');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        showToast('File Too Large', 'File size must be less than 10MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        // Clear previous uploads
        AdminState.uploadedFiles = [];
        
        // Create preview item
        const isImage = file.type.startsWith('image/');
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        previewItem.dataset.fileName = file.name;
        
        if (isImage) {
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)">&times;</button>
            `;
        } else {
            previewItem.innerHTML = `
                <video src="${e.target.result}" controls></video>
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)">&times;</button>
            `;
        }
        
        // Add to preview container
        const uploadPreview = document.getElementById('adminUploadPreview');
        uploadPreview.innerHTML = '';
        uploadPreview.appendChild(previewItem);
        
        // Store file data
        AdminState.uploadedFiles.push({
            name: file.name,
            type: isImage ? 'image' : 'video',
            data: e.target.result,
            size: file.size
        });
        
        // Hide URL input
        document.getElementById('adminUrlInputGroup').style.display = 'none';
        
        // Update post type based on file
        const postTypeSelect = document.getElementById('adminPostType');
        if (postTypeSelect) {
            postTypeSelect.value = isImage ? 'photo' : 'video';
        }
    };
    
    reader.readAsDataURL(file);
}

// Handle multiple file upload for gallery/videos
function handleMultipleAdminUpload(files, type) {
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
    
    let uploadedCount = 0;
    
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const item = {
                id: Date.now() + Math.random(),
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
            
            if (uploadedCount === validFiles.length) {
                showToast('Success', `Uploaded ${uploadedCount} ${type === 'gallery' ? 'image(s)' : 'video(s)'}`, 'success');
                
                // Reload the manage section
                if (type === 'gallery') {
                    loadGalleryManage();
                } else {
                    loadVideosManage();
                }
            }
        };
        reader.readAsDataURL(file);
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
        document.getElementById('profileImagePreview').innerHTML = `
            <img src="${e.target.result}" alt="Profile Picture">
        `;
        
        showToast('Success', 'Profile picture updated', 'success');
    };
    
    reader.readAsDataURL(file);
}

// Remove admin preview item
function removeAdminPreviewItem(button) {
    const previewItem = button.closest('.preview-item');
    const fileName = previewItem.dataset.fileName;
    
    // Remove from uploaded files
    AdminState.uploadedFiles = AdminState.uploadedFiles.filter(file => file.name !== fileName);
    
    // Remove from DOM
    previewItem.remove();
    
    // Show URL input if no files uploaded
    if (AdminState.uploadedFiles.length === 0) {
        document.getElementById('adminUrlInputGroup').style.display = 'block';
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
            postDateInput.value = new Date().toISOString().split('T')[0];
        }
        
        // Form submission
        adminPostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const postType = document.getElementById('adminPostType').value;
            const title = document.getElementById('adminPostTitle').value;
            const description = document.getElementById('adminPostDescription').value;
            const mediaUrl = document.getElementById('adminPostMedia').value;
            const tags = document.getElementById('adminPostTags').value;
            const date = document.getElementById('adminPostDate').value;
            const status = document.getElementById('adminPostStatus').value;
            
            // Check if we have uploaded files
            let finalMediaUrl = mediaUrl;
            
            if (AdminState.uploadedFiles.length > 0 && postType !== 'update') {
                // Use the first uploaded file
                finalMediaUrl = AdminState.uploadedFiles[0].data;
            }
            
            // Create post object
            const newPost = {
                id: Date.now(),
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
            showToast('Success', 'Post created successfully!', 'success');
            
            // Reset form
            adminPostForm.reset();
            AdminState.uploadedFiles = [];
            document.getElementById('adminUploadPreview').innerHTML = '';
            document.getElementById('adminUrlInputGroup').style.display = 'block';
            document.getElementById('adminPostDate').value = new Date().toISOString().split('T')[0];
            
            // Clear preview
            document.getElementById('adminPreviewContent').innerHTML = '<p>Your post preview will appear here</p>';
            
            // Reload posts table
            loadPostsTable();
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
                    date: new Date().toISOString().split('T')[0]
                });
                
                // Display preview
                document.getElementById('adminPreviewContent').innerHTML = previewHTML;
            });
        }
        
        // Form reset
        adminPostForm.addEventListener('reset', function() {
            AdminState.uploadedFiles = [];
            document.getElementById('adminUploadPreview').innerHTML = '';
            document.getElementById('adminUrlInputGroup').style.display = 'block';
            document.getElementById('adminPostDate').value = new Date().toISOString().split('T')[0];
        });
    }
    
    // Profile info form
    const profileInfoForm = document.getElementById('profileInfoForm');
    if (profileInfoForm) {
        profileInfoForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Save profile info
            const profileData = {
                name: document.getElementById('playerName').value,
                hometown: document.getElementById('playerHometown').value,
                club: document.getElementById('playerClub').value,
                position: document.getElementById('playerPosition').value,
                competitions: document.getElementById('playerCompetitions').value,
                bio: document.getElementById('playerBio').value
            };
            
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
            
            const username = document.getElementById('adminUsername').value;
            const password = document.getElementById('adminPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            
            if (password !== confirmPassword) {
                showToast('Error', 'Passwords do not match', 'error');
                return;
            }
            
            if (password.length < 6) {
                showToast('Error', 'Password must be at least 6 characters', 'error');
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

// Setup admin modal
function setupAdminModal() {
    const modal = document.getElementById('confirmationModal');
    const closeBtn = modal.querySelector('.modal-close');
    const cancelBtn = document.getElementById('modalCancelBtn');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    
    // Close modal
    closeBtn.addEventListener('click', closeAdminModal);
    cancelBtn.addEventListener('click', closeAdminModal);
    
    // Confirm action
    confirmBtn.addEventListener('click', function() {
        if (AdminState.pendingAction && typeof AdminState.pendingAction === 'function') {
            AdminState.pendingAction();
        }
        closeAdminModal();
    });
    
    // Close when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeAdminModal();
        }
    });
}

// Show confirmation modal
function showConfirmationModal(title, message, confirmCallback) {
    const modal = document.getElementById('confirmationModal');
    const titleEl = document.getElementById('modalConfirmTitle');
    const messageEl = document.getElementById('modalConfirmMessage');
    
    titleEl.textContent = title;
    messageEl.textContent = message;
    AdminState.pendingAction = confirmCallback;
    
    modal.style.display = 'block';
}

// Close admin modal
function closeAdminModal() {
    const modal = document.getElementById('confirmationModal');
    modal.style.display = 'none';
    AdminState.pendingAction = null;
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
        title: title,
        description: description || '',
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
    // Load posts
    const savedPosts = localStorage.getItem('dosunmu_posts');
    if (savedPosts) {
        AdminState.posts = JSON.parse(savedPosts);
    }
    
    // Load gallery
    const savedGallery = localStorage.getItem('dosunmu_gallery');
    if (savedGallery) {
        AdminState.gallery = JSON.parse(savedGallery);
    }
    
    // Load videos
    const savedVideos = localStorage.getItem('dosunmu_videos');
    if (savedVideos) {
        AdminState.videos = JSON.parse(savedVideos);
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
    allItems.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
    
    // Get latest 5
    const recentItems = allItems.slice(0, 5);
    
    let activityHTML = '';
    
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
    
    if (activityHTML === '') {
        activityHTML = '<p class="empty-text">No recent activity</p>';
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
            post.title.toLowerCase().includes(searchTerm) || 
            post.description.toLowerCase().includes(searchTerm)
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
    
    pagePosts.forEach(post => {
        tableHTML += `
            <tr>
                <td>${post.title}</td>
                <td>${post.type.charAt(0).toUpperCase() + post.type.slice(1)}</td>
                <td>${post.tags}</td>
                <td>${formatDate(post.date)}</td>
                <td><span class="status-badge status-${post.published ? 'published' : 'draft'}">${post.published ? 'Published' : 'Draft'}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn-small btn-edit" onclick="editPost(${post.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn-small btn-toggle" onclick="togglePostStatus(${post.id})" title="${post.published ? 'Unpublish' : 'Publish'}">
                            <i class="fas fa-${post.published ? 'eye-slash' : 'eye'}"></i>
                        </button>
                        <button class="action-btn-small btn-delete" onclick="deletePost(${post.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    if (tableHTML === '') {
        tableHTML = `
            <tr>
                <td colspan="6" class="empty-text">No posts found</td>
            </tr>
        `;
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
    
    pageItems.forEach(item => {
        galleryHTML += `
            <div class="manage-item">
                <img src="${item.mediaUrl}" alt="${item.title}" onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
                <div class="manage-item-info">
                    <div class="manage-item-title">${item.title}</div>
                    <div class="manage-item-meta">
                        <span>${item.tags}</span>
                        <span>${formatDate(item.date)}</span>
                    </div>
                    <div class="manage-item-actions">
                        <button class="action-btn-small btn-toggle" onclick="toggleGalleryStatus(${item.id})" title="${item.published ? 'Unpublish' : 'Publish'}">
                            <i class="fas fa-${item.published ? 'eye-slash' : 'eye'}"></i>
                        </button>
                        <button class="action-btn-small btn-delete" onclick="deleteGalleryItem(${item.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    if (galleryHTML === '') {
        galleryHTML = '<p class="empty-text">No gallery items found</p>';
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
    
    pageItems.forEach(item => {
        const isYouTube = item.mediaUrl.includes('youtube') || item.mediaUrl.includes('youtu.be');
        const thumbnail = isYouTube ? 
            `https://img.youtube.com/vi/${extractYouTubeId(item.mediaUrl)}/hqdefault.jpg` : 
            item.mediaUrl;
        
        videosHTML += `
            <div class="manage-item">
                ${isYouTube ? 
                    `<img src="${thumbnail}" alt="${item.title}">` : 
                    `<video>
                        <source src="${item.mediaUrl}" type="video/mp4">
                    </video>`
                }
                <div class="manage-item-info">
                    <div class="manage-item-title">${item.title}</div>
                    <div class="manage-item-meta">
                        <span>${item.tags}</span>
                        <span>${formatDate(item.date)}</span>
                    </div>
                    <div class="manage-item-actions">
                        <button class="action-btn-small btn-toggle" onclick="toggleVideoStatus(${item.id})" title="${item.published ? 'Unpublish' : 'Publish'}">
                            <i class="fas fa-${item.published ? 'eye-slash' : 'eye'}"></i>
                        </button>
                        <button class="action-btn-small btn-delete" onclick="deleteVideo(${item.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    if (videosHTML === '') {
        videosHTML = '<p class="empty-text">No videos found</p>';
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
        const profileData = JSON.parse(savedProfile);
        
        document.getElementById('playerName').value = profileData.name || 'Dosunmu Abdulqadri';
        document.getElementById('playerHometown').value = profileData.hometown || 'Ilorin, Kwara State';
        document.getElementById('playerClub').value = profileData.club || 'Telu FC Iwo, Osun State';
        document.getElementById('playerPosition').value = profileData.position || 'Forward / Winger';
        document.getElementById('playerCompetitions').value = profileData.competitions || 'Amateur 1 League & Federation Cup of Nigeria';
        document.getElementById('playerBio').value = profileData.bio || '';
    }
    
    // Load profile image
    const savedProfileImage = localStorage.getItem('dosunmu_profile');
    const profileImagePreview = document.getElementById('profileImagePreview');
    if (savedProfileImage && profileImagePreview) {
        profileImagePreview.innerHTML = `
            <img src="${savedProfileImage}" alt="Profile Picture">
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
            <button class="pagination-btn" onclick="changePage('${type}', ${currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;
    }
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `
                <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="changePage('${type}', ${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += `<span class="pagination-dots">...</span>`;
        }
    }
    
    // Next button
    if (currentPage < totalPages) {
        paginationHTML += `
            <button class="pagination-btn" onclick="changePage('${type}', ${currentPage + 1})">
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
}

// Post management functions
function editPost(id) {
    const post = AdminState.posts.find(p => p.id === id);
    if (!post) return;
    
    // Switch to create post section
    const navLinks = document.querySelectorAll('.admin-nav-link');
    navLinks.forEach(l => l.classList.remove('active'));
    document.querySelector('.admin-nav-link[data-section="create-post"]').classList.add('active');
    switchAdminSection('create-post');
    
    // Fill form
    document.getElementById('adminPostType').value = post.type;
    document.getElementById('adminPostTitle').value = post.title;
    document.getElementById('adminPostDescription').value = post.description || '';
    document.getElementById('adminPostMedia').value = post.isUploaded ? '' : post.mediaUrl;
    document.getElementById('adminPostTags').value = post.tags;
    document.getElementById('adminPostDate').value = post.date;
    document.getElementById('adminPostStatus').value = post.published ? 'published' : 'draft';
    
    // Handle uploaded files
    if (post.isUploaded) {
        AdminState.uploadedFiles = [{
            name: 'uploaded-file',
            type: post.type === 'photo' ? 'image' : 'video',
            data: post.mediaUrl
        }];
        
        const previewItem = document.createElement('div');
        previewItem.className = 'preview-item';
        
        if (post.type === 'photo') {
            previewItem.innerHTML = `
                <img src="${post.mediaUrl}" alt="Preview">
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)">&times;</button>
            `;
        } else {
            previewItem.innerHTML = `
                <video src="${post.mediaUrl}" controls></video>
                <button class="remove-preview" onclick="removeAdminPreviewItem(this)">&times;</button>
            `;
        }
        
        document.getElementById('adminUploadPreview').innerHTML = '';
        document.getElementById('adminUploadPreview').appendChild(previewItem);
        document.getElementById('adminUrlInputGroup').style.display = 'none';
    }
    
    showToast('Edit Mode', 'Editing post. Update and save changes.', 'info');
}

function togglePostStatus(id) {
    const postIndex = AdminState.posts.findIndex(p => p.id === id);
    if (postIndex === -1) return;
    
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
    if (itemIndex === -1) return;
    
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
    if (itemIndex === -1) return;
    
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
    
    if (item.mediaUrl) {
        if (isImage) {
            mediaHTML = `<img src="${item.mediaUrl}" alt="${item.title}" style="width:100%; border-radius:4px;">`;
        } else if (isVideo) {
            const youtubeId = extractYouTubeId(item.mediaUrl);
            if (youtubeId) {
                mediaHTML = `<img src="https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg" alt="${item.title}" style="width:100%; border-radius:4px;">`;
            } else {
                mediaHTML = `<div style="background:#333; color:white; padding:2rem; text-align:center; border-radius:4px;">
                    <i class="fas fa-video" style="font-size:2rem;"></i>
                    <p>Video Preview</p>
                </div>`;
            }
        } else {
            mediaHTML = `<div style="background:var(--primary-color); color:white; padding:2rem; text-align:center; border-radius:4px;">
                <i class="fas fa-newspaper" style="font-size:2rem;"></i>
                <p>Update Post</p>
            </div>`;
        }
    }
    
    return `
        <div style="background:white; border-radius:var(--radius); overflow:hidden; box-shadow:var(--shadow);">
            <div style="height:150px; overflow:hidden;">
                ${mediaHTML}
            </div>
            <div style="padding:1rem;">
                <span style="display:inline-block; padding:4px 12px; background:${isImage ? '#4CAF50' : isVideo ? '#FF5722' : '#2196F3'}; color:white; border-radius:20px; font-size:0.8rem; font-weight:600; margin-bottom:0.5rem;">
                    ${item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                </span>
                <h4 style="margin:0 0 0.5rem; color:var(--primary-color);">${item.title}</h4>
                <p style="color:#666; font-size:0.9rem; margin:0 0 1rem;">${item.description || ''}</p>
                <div style="display:flex; justify-content:space-between; color:#666; font-size:0.8rem;">
                    <span>${item.tags}</span>
                    <span>${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
}

function extractYouTubeId(url) {
    if (!url) return null;
    
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
}

function formatDate(dateString) {
    if (!dateString) return 'Recently';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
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