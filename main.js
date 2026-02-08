// Main Application for User Website
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the app
    initApp();
    
    // Load data for current page
    loadPageData();
});

// Application State
const AppState = {
    currentPage: 'home',
    posts: [],
    gallery: [],
    videos: [],
    currentModalIndex: -1,
    currentFilter: 'all'
};

// Initialize the application
function initApp() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobileMenu');
    const mainNav = document.getElementById('mainNav');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            mainNav.classList.toggle('active');
        });
    }
    
    // Navigation
    setupNavigation();
    
    // Gallery filters
    setupGalleryFilters();
    
    // Modal functionality
    setupModal();
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (mainNav && !event.target.closest('nav') && !event.target.closest('.mobile-menu')) {
            mainNav.classList.remove('active');
        }
    });
    
    // Load data from localStorage
    loadDataFromStorage();
}

// Load data from localStorage
function loadDataFromStorage() {
    // Load posts
    const savedPosts = localStorage.getItem('dosunmu_posts');
    if (savedPosts) {
        AppState.posts = JSON.parse(savedPosts).filter(post => post.published !== false);
    }
    
    // Load gallery
    const savedGallery = localStorage.getItem('dosunmu_gallery');
    if (savedGallery) {
        AppState.gallery = JSON.parse(savedGallery).filter(item => item.published !== false);
    }
    
    // Load videos
    const savedVideos = localStorage.getItem('dosunmu_videos');
    if (savedVideos) {
        AppState.videos = JSON.parse(savedVideos).filter(video => video.published !== false);
    }
    
    // Load profile image
    const savedProfile = localStorage.getItem('dosunmu_profile');
    if (savedProfile) {
        const profileImage = document.getElementById('profileImage');
        if (profileImage) {
            profileImage.innerHTML = `
                <img src="${savedProfile}" alt="Profile Picture">
                <p>Profile Picture</p>
            `;
        }
    }
}

// Setup navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link:not(.admin-link)');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Update active link
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Get target page
            const targetId = this.getAttribute('href').substring(1);
            
            // Switch page
            switchPage(targetId);
            
            // Close mobile menu
            const mainNav = document.getElementById('mainNav');
            if (mainNav) mainNav.classList.remove('active');
        });
    });
    
    // Handle direct hash navigation
    window.addEventListener('hashchange', function() {
        const hash = window.location.hash.substring(1) || 'home';
        switchPage(hash);
    });
}

// Switch between pages
function switchPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        AppState.currentPage = pageId;
        
        // Load data for the page
        loadPageData();
        
        // Scroll to top
        window.scrollTo(0, 0);
    }
}

// Load data for current page
function loadPageData() {
    switch(AppState.currentPage) {
        case 'home':
            loadHomePosts();
            break;
        case 'gallery':
            loadGallery();
            break;
        case 'videos':
            loadVideos();
            break;
    }
}

// Setup gallery filters
function setupGalleryFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active filter
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Filter gallery
            const filter = this.getAttribute('data-filter');
            AppState.currentFilter = filter;
            loadGallery();
        });
    });
}

// Setup modal functionality
function setupModal() {
    const modal = document.getElementById('mediaModal');
    const closeBtn = document.querySelector('.modal-close');
    
    if (!modal || !closeBtn) return;
    
    // Close modal
    closeBtn.addEventListener('click', () => closeModal());
    
    // Close when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    // Navigation
    const prevBtn = document.getElementById('modalPrev');
    const nextBtn = document.getElementById('modalNext');
    
    if (prevBtn) prevBtn.addEventListener('click', showPrevMedia);
    if (nextBtn) nextBtn.addEventListener('click', showNextMedia);
    
    // Close with ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowLeft') showPrevMedia();
        if (e.key === 'ArrowRight') showNextMedia();
    });
}

// Open modal with media
function openModal(mediaItem, index, mediaArray) {
    const modal = document.getElementById('mediaModal');
    const modalImage = document.getElementById('modalImage');
    const modalVideo = document.getElementById('modalVideo');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalDate = document.getElementById('modalDate');
    const modalType = document.getElementById('modalType');
    
    if (!modal) return;
    
    // Store current media array and index
    AppState.currentModalIndex = index;
    AppState.currentModalArray = mediaArray;
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Clear previous content
    if (modalImage) modalImage.style.display = 'none';
    if (modalVideo) modalVideo.innerHTML = '';
    
    // Set content based on media type
    if (mediaItem.type === 'photo' || mediaItem.type === 'image') {
        if (modalImage) {
            modalImage.src = mediaItem.mediaUrl;
            modalImage.style.display = 'block';
            modalImage.onerror = function() {
                this.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
            };
        }
    } else if (mediaItem.type === 'video') {
        if (modalVideo) {
            const isYouTube = mediaItem.mediaUrl.includes('youtube') || mediaItem.mediaUrl.includes('youtu.be');
            
            if (isYouTube) {
                const youtubeId = extractYouTubeId(mediaItem.mediaUrl);
                if (youtubeId) {
                    modalVideo.innerHTML = `
                        <iframe 
                            src="https://www.youtube.com/embed/${youtubeId}?autoplay=1" 
                            frameborder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    `;
                }
            } else {
                modalVideo.innerHTML = `
                    <video controls autoplay style="width:100%; max-height:60vh;">
                        <source src="${mediaItem.mediaUrl}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                `;
            }
        }
    }
    
    // Set text content
    if (modalTitle) modalTitle.textContent = mediaItem.title;
    if (modalDescription) modalDescription.textContent = mediaItem.description || '';
    if (modalDate) modalDate.textContent = formatDate(mediaItem.date);
    if (modalType) modalType.textContent = mediaItem.type.charAt(0).toUpperCase() + mediaItem.type.slice(1);
    
    // Show/hide navigation buttons
    const prevBtn = document.getElementById('modalPrev');
    const nextBtn = document.getElementById('modalNext');
    
    if (mediaArray.length <= 1) {
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
    } else {
        if (prevBtn) prevBtn.style.display = 'flex';
        if (nextBtn) nextBtn.style.display = 'flex';
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('mediaModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Stop videos
        const modalVideo = document.getElementById('modalVideo');
        if (modalVideo) modalVideo.innerHTML = '';
    }
}

// Show previous media in modal
function showPrevMedia() {
    if (!AppState.currentModalArray || AppState.currentModalArray.length <= 1) return;
    
    AppState.currentModalIndex = (AppState.currentModalIndex - 1 + AppState.currentModalArray.length) % AppState.currentModalArray.length;
    const prevItem = AppState.currentModalArray[AppState.currentModalIndex];
    openModal(prevItem, AppState.currentModalIndex, AppState.currentModalArray);
}

// Show next media in modal
function showNextMedia() {
    if (!AppState.currentModalArray || AppState.currentModalArray.length <= 1) return;
    
    AppState.currentModalIndex = (AppState.currentModalIndex + 1) % AppState.currentModalArray.length;
    const nextItem = AppState.currentModalArray[AppState.currentModalIndex];
    openModal(nextItem, AppState.currentModalIndex, AppState.currentModalArray);
}

// Load home page posts
function loadHomePosts() {
    const homePostsContainer = document.getElementById('homePosts');
    
    if (!homePostsContainer) return;
    
    // Get latest 6 posts (mix of all types)
    const latestPosts = AppState.posts.slice(0, 6);
    
    if (latestPosts.length === 0) {
        homePostsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-newspaper"></i>
                <h3>No updates yet</h3>
                <p>Check back soon for updates!</p>
            </div>
        `;
        return;
    }
    
    // Generate posts HTML
    let postsHTML = '';
    
    latestPosts.forEach((post, index) => {
        postsHTML += generateMediaHTML(post, index);
    });
    
    homePostsContainer.innerHTML = postsHTML;
    
    // Add click event to posts
    addMediaClickEvents();
}

// Generate media HTML
function generateMediaHTML(item, index = 0) {
    let mediaHTML = '';
    const isImage = item.type === 'photo' || item.type === 'image';
    const isVideo = item.type === 'video';
    
    if (item.mediaUrl) {
        if (isImage) {
            mediaHTML = `
                <img src="${item.mediaUrl}" alt="${item.title}" 
                     onerror="this.src='https://via.placeholder.com/400x200?text=Image+Not+Found'">
            `;
        } else if (isVideo) {
            const youtubeId = extractYouTubeId(item.mediaUrl);
            if (youtubeId) {
                mediaHTML = `
                    <div class="video-preview">
                        <img src="https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg" alt="${item.title}">
                        <div class="video-play-btn">
                            <i class="fas fa-play"></i>
                        </div>
                    </div>
                `;
            } else {
                mediaHTML = `
                    <video>
                        <source src="${item.mediaUrl}" type="video/mp4">
                    </video>
                    <div class="video-play-btn">
                        <i class="fas fa-play"></i>
                    </div>
                `;
            }
        } else {
            mediaHTML = `<div class="update-placeholder"><i class="fas fa-newspaper"></i></div>`;
        }
    } else {
        mediaHTML = `<div class="placeholder-media"><i class="fas fa-newspaper"></i></div>`;
    }
    
    const cardClass = isVideo ? 'video-card' : isImage ? 'gallery-item' : 'post-card';
    
    return `
        <div class="${cardClass}" data-index="${index}" data-type="${item.type}" data-filter="${item.tags || 'all'}">
            <div class="${isVideo ? 'video-media' : isImage ? 'gallery-media' : 'post-media'}">
                ${mediaHTML}
            </div>
            <div class="${isVideo ? 'video-info' : isImage ? 'gallery-info' : 'post-info'}">
                ${!isImage && !isVideo ? `<span class="post-type ${item.type}">${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>` : ''}
                <h3 class="${isVideo ? 'video-title' : isImage ? 'gallery-title' : 'post-title'}">${item.title}</h3>
                <p class="${isVideo ? 'video-description' : isImage ? 'gallery-description' : 'post-description'}">${item.description || ''}</p>
                <div class="${isVideo ? 'video-meta' : isImage ? 'gallery-meta' : 'post-meta'}">
                    <span class="${isVideo ? 'video-date' : isImage ? 'gallery-date' : 'post-date'}"><i class="far fa-calendar"></i> ${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
}

// Add click events to media items
function addMediaClickEvents() {
    document.querySelectorAll('.post-card, .gallery-item, .video-card').forEach((card, index) => {
        card.addEventListener('click', function(e) {
            // Don't trigger if clicking on buttons or links
            if (e.target.tagName === 'BUTTON' || e.target.closest('button') || 
                e.target.tagName === 'A' || e.target.closest('a')) {
                return;
            }
            
            const type = this.dataset.type || 'photo';
            const filter = this.dataset.filter || 'all';
            
            // Get the appropriate array based on context
            let mediaArray, itemIndex;
            
            if (this.classList.contains('gallery-item')) {
                mediaArray = AppState.gallery.filter(item => 
                    AppState.currentFilter === 'all' || item.tags === AppState.currentFilter
                );
                itemIndex = Array.from(this.parentNode.children).indexOf(this);
            } else if (this.classList.contains('video-card')) {
                mediaArray = AppState.videos;
                itemIndex = index;
            } else {
                mediaArray = AppState.posts.filter(post => post.type === type);
                itemIndex = Array.from(this.parentNode.children).indexOf(this);
            }
            
            // Get the media item
            const mediaItem = mediaArray[itemIndex];
            if (mediaItem) {
                openModal(mediaItem, itemIndex, mediaArray);
            }
        });
    });
}

// Load gallery
function loadGallery() {
    const galleryContainer = document.getElementById('galleryContainer');
    
    if (!galleryContainer) return;
    
    // Filter gallery items
    const galleryItems = AppState.currentFilter === 'all' 
        ? AppState.gallery 
        : AppState.gallery.filter(item => item.tags === AppState.currentFilter);
    
    if (galleryItems.length === 0) {
        galleryContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-images"></i>
                <h3>No photos yet</h3>
                <p>Check back soon for gallery updates!</p>
            </div>
        `;
        return;
    }
    
    // Generate gallery HTML
    let galleryHTML = '';
    
    galleryItems.forEach((item, index) => {
        galleryHTML += generateMediaHTML(item, index);
    });
    
    galleryContainer.innerHTML = galleryHTML;
    
    // Add click event to gallery items
    addMediaClickEvents();
}

// Load videos
function loadVideos() {
    const videosContainer = document.getElementById('videosContainer');
    
    if (!videosContainer) return;
    
    if (AppState.videos.length === 0) {
        videosContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-video"></i>
                <h3>No videos yet</h3>
                <p>Check back soon for video updates!</p>
            </div>
        `;
        return;
    }
    
    // Generate videos HTML
    let videosHTML = '';
    
    AppState.videos.forEach((video, index) => {
        videosHTML += generateMediaHTML(video, index);
    });
    
    videosContainer.innerHTML = videosHTML;
    
    // Add click event to videos
    addMediaClickEvents();
}

// Extract YouTube ID from URL
function extractYouTubeId(url) {
    if (!url) return null;
    
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[7].length === 11) ? match[7] : null;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return 'Recently';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}