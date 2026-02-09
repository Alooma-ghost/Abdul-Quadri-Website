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
    currentFilter: 'all',
    isLoading: false
};

// Initialize the application
function initApp() {
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobileMenu');
    const mainNav = document.getElementById('mainNav');
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            mainNav.classList.toggle('active');
            mobileMenuBtn.setAttribute('aria-expanded', mainNav.classList.contains('active'));
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!event.target.closest('nav') && !event.target.closest('.mobile-menu')) {
                mainNav.classList.remove('active');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
        
        // Close menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                mainNav.classList.remove('active');
                mobileMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }
    
    // Navigation
    setupNavigation();
    
    // Gallery filters
    setupGalleryFilters();
    
    // Modal functionality
    setupModal();
    
    // Load data from localStorage
    loadDataFromStorage();
    
    // Add touch event listeners for better mobile
    setupTouchEvents();
}

// Setup touch events for better mobile experience
function setupTouchEvents() {
    // Prevent double tap zoom on buttons
    const buttons = document.querySelectorAll('button, .btn, .nav-link, .filter-btn');
    buttons.forEach(button => {
        button.addEventListener('touchstart', function(e) {
            // Add active state
            this.classList.add('active-touch');
            
            // Prevent context menu on long press
            e.preventDefault();
        }, { passive: false });
        
        button.addEventListener('touchend', function() {
            // Remove active state
            this.classList.remove('active-touch');
        });
    });
    
    // Fix for iOS 100vh issue
    function setVH() {
        let vh = window.innerHeight * 0.01;
        document.documentElement.style.setProperty('--vh', `${vh}px`);
    }
    
    setVH();
    window.addEventListener('resize', setVH);
    window.addEventListener('orientationchange', setVH);
}

// Load data from localStorage
function loadDataFromStorage() {
    try {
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
    } catch (error) {
        console.error('Error loading data from storage:', error);
        showErrorState();
    }
}

function showErrorState() {
    const containers = ['homePosts', 'galleryContainer', 'videosContainer'];
    containers.forEach(containerId => {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <h3>Error Loading Content</h3>
                    <p>Please try refreshing the page</p>
                </div>
            `;
        }
    });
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
            const mobileMenuBtn = document.getElementById('mobileMenu');
            if (mainNav) {
                mainNav.classList.remove('active');
                if (mobileMenuBtn) {
                    mobileMenuBtn.setAttribute('aria-expanded', 'false');
                }
            }
            
            // Add loading state
            showLoadingState(targetId);
        });
    });
    
    // Handle direct hash navigation
    window.addEventListener('hashchange', function() {
        const hash = window.location.hash.substring(1) || 'home';
        switchPage(hash);
        showLoadingState(hash);
    });
    
    // Initial page load
    const initialHash = window.location.hash.substring(1) || 'home';
    switchPage(initialHash);
}

// Show loading state
function showLoadingState(pageId) {
    const containers = {
        'home': 'homePosts',
        'gallery': 'galleryContainer',
        'videos': 'videosContainer'
    };
    
    const containerId = containers[pageId];
    if (containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = `
                <div class="loading-${pageId}">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Loading ${pageId}...</p>
                </div>
            `;
        }
    }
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
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Update URL without triggering hashchange
        history.pushState(null, null, `#${pageId}`);
    }
}

// Load data for current page
function loadPageData() {
    // Clear any existing timeouts
    if (AppState.loadTimeout) {
        clearTimeout(AppState.loadTimeout);
    }
    
    // Simulate loading delay for better UX
    AppState.isLoading = true;
    AppState.loadTimeout = setTimeout(() => {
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
        AppState.isLoading = false;
    }, 300); // Short delay for perceived performance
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
    
    // Handle mobile gestures for modal navigation
    let touchStartX = 0;
    let touchEndX = 0;
    
    modal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    modal.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const difference = touchStartX - touchEndX;
        
        if (Math.abs(difference) > swipeThreshold) {
            if (difference > 0) {
                // Swipe left - next
                showNextMedia();
            } else {
                // Swipe right - previous
                showPrevMedia();
            }
        }
    }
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
    document.body.classList.add('modal-open');
    
    // Clear previous content
    if (modalImage) {
        modalImage.style.display = 'none';
        modalImage.src = ''; // Clear src to prevent old image flashing
    }
    if (modalVideo) modalVideo.innerHTML = '';
    
    // Show loading in modal
    if (modalTitle) modalTitle.textContent = 'Loading...';
    if (modalDescription) modalDescription.textContent = '';
    
    // Load content with delay for better UX
    setTimeout(() => {
        // Set content based on media type
        if (mediaItem.type === 'photo' || mediaItem.type === 'image') {
            if (modalImage) {
                modalImage.src = mediaItem.mediaUrl;
                modalImage.style.display = 'block';
                modalImage.onerror = function() {
                    this.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
                    this.onerror = null; // Prevent infinite loop
                };
                
                // Handle image load
                modalImage.onload = function() {
                    // Image loaded successfully
                };
            }
        } else if (mediaItem.type === 'video') {
            if (modalVideo) {
                const isYouTube = mediaItem.mediaUrl.includes('youtube') || mediaItem.mediaUrl.includes('youtu.be');
                
                if (isYouTube) {
                    const youtubeId = extractYouTubeId(mediaItem.mediaUrl);
                    if (youtubeId) {
                        modalVideo.innerHTML = `
                            <div class="youtube-container">
                                <iframe 
                                    src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0" 
                                    frameborder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                    allowfullscreen
                                    loading="lazy">
                                </iframe>
                            </div>
                        `;
                    }
                } else {
                    modalVideo.innerHTML = `
                        <video controls autoplay playsinline style="width:100%; max-height:60vh;">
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
    }, 100);
}

// Close modal
function closeModal() {
    const modal = document.getElementById('mediaModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.classList.remove('modal-open');
        
        // Stop videos
        const modalVideo = document.getElementById('modalVideo');
        if (modalVideo) {
            // Stop YouTube iframe
            const iframe = modalVideo.querySelector('iframe');
            if (iframe) {
                const src = iframe.src;
                iframe.src = src.replace(/(autoplay=)\d/gi, '$10'); // Remove autoplay
            }
            
            // Stop HTML5 video
            const video = modalVideo.querySelector('video');
            if (video) {
                video.pause();
                video.currentTime = 0;
            }
            
            modalVideo.innerHTML = '';
        }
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
        postsHTML += generateMediaHTML(post, index, 'home');
    });
    
    homePostsContainer.innerHTML = postsHTML;
    
    // Add click event to posts
    addMediaClickEvents();
}

// Generate media HTML
function generateMediaHTML(item, index = 0, context = 'home') {
    let mediaHTML = '';
    const isImage = item.type === 'photo' || item.type === 'image';
    const isVideo = item.type === 'video';
    const isUpdate = item.type === 'update';
    
    // Determine aspect ratio based on context
    const aspectRatio = context === 'home' ? '16/9' : '1/1';
    
    if (item.mediaUrl && !isUpdate) {
        if (isImage) {
            mediaHTML = `
                <img src="${item.mediaUrl}" alt="${item.title}" 
                     loading="lazy"
                     onerror="this.src='https://via.placeholder.com/400x225?text=Image+Not+Found'">
            `;
        } else if (isVideo) {
            const youtubeId = extractYouTubeId(item.mediaUrl);
            if (youtubeId) {
                mediaHTML = `
                    <div class="video-preview">
                        <img src="https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg" 
                             alt="${item.title}"
                             loading="lazy"
                             onerror="this.src='https://via.placeholder.com/400x225?text=Video+Thumbnail'">
                        <div class="video-play-btn">
                            <i class="fas fa-play"></i>
                        </div>
                    </div>
                `;
            } else {
                mediaHTML = `
                    <video preload="metadata">
                        <source src="${item.mediaUrl}" type="video/mp4">
                    </video>
                    <div class="video-play-btn">
                        <i class="fas fa-play"></i>
                    </div>
                `;
            }
        }
    } else {
        // For updates without media or as fallback
        const icon = isUpdate ? 'newspaper' : isImage ? 'image' : 'video';
        mediaHTML = `
            <div class="placeholder-media" style="aspect-ratio: ${aspectRatio};">
                <i class="fas fa-${icon}"></i>
                <p>${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</p>
            </div>
        `;
    }
    
    const cardClass = isVideo ? 'video-card' : isImage ? 'gallery-item' : 'post-card';
    const mediaClass = isVideo ? 'video-media' : isImage ? 'gallery-media' : 'post-media';
    const infoClass = isVideo ? 'video-info' : isImage ? 'gallery-info' : 'post-info';
    const titleClass = isVideo ? 'video-title' : isImage ? 'gallery-title' : 'post-title';
    const descClass = isVideo ? 'video-description' : isImage ? 'gallery-description' : 'post-description';
    const metaClass = isVideo ? 'video-meta' : isImage ? 'gallery-meta' : 'post-meta';
    const dateClass = isVideo ? 'video-date' : isImage ? 'gallery-date' : 'post-date';
    
    return `
        <div class="${cardClass}" data-index="${index}" data-type="${item.type}" data-filter="${item.tags || 'all'}" role="button" tabindex="0" aria-label="View ${item.title}">
            <div class="${mediaClass}" style="aspect-ratio: ${aspectRatio};">
                ${mediaHTML}
            </div>
            <div class="${infoClass}">
                ${!isImage && !isVideo ? `<span class="post-type ${item.type}">${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</span>` : ''}
                <h3 class="${titleClass}">${item.title}</h3>
                <p class="${descClass}">${item.description || ''}</p>
                <div class="${metaClass}">
                    <span class="${dateClass}"><i class="far fa-calendar"></i> ${formatDate(item.date)}</span>
                </div>
            </div>
        </div>
    `;
}

// Add click events to media items
function addMediaClickEvents() {
    document.querySelectorAll('.post-card, .gallery-item, .video-card').forEach((card, index) => {
        // Click event
        card.addEventListener('click', function(e) {
            handleMediaClick(this, e);
        });
        
        // Keyboard navigation
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleMediaClick(this, e);
            }
        });
        
        // Touch events
        card.addEventListener('touchstart', function(e) {
            this.classList.add('card-touch');
        }, { passive: true });
        
        card.addEventListener('touchend', function(e) {
            this.classList.remove('card-touch');
        }, { passive: true });
    });
}

function handleMediaClick(card, e) {
    // Don't trigger if clicking on buttons or links
    if (e.target.tagName === 'BUTTON' || e.target.closest('button') || 
        e.target.tagName === 'A' || e.target.closest('a')) {
        return;
    }
    
    const type = card.dataset.type || 'photo';
    const filter = card.dataset.filter || 'all';
    
    // Get the appropriate array based on context
    let mediaArray, itemIndex;
    
    if (card.classList.contains('gallery-item')) {
        mediaArray = AppState.gallery.filter(item => 
            AppState.currentFilter === 'all' || item.tags === AppState.currentFilter
        );
        itemIndex = parseInt(card.dataset.index);
    } else if (card.classList.contains('video-card')) {
        mediaArray = AppState.videos;
        itemIndex = parseInt(card.dataset.index);
    } else {
        mediaArray = AppState.posts.filter(post => post.type === type);
        itemIndex = parseInt(card.dataset.index);
    }
    
    // Get the media item
    const mediaItem = mediaArray[itemIndex];
    if (mediaItem) {
        openModal(mediaItem, itemIndex, mediaArray);
    }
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
        galleryHTML += generateMediaHTML(item, index, 'gallery');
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
        videosHTML += generateMediaHTML(video, index, 'videos');
    });
    
    videosContainer.innerHTML = videosHTML;
    
    // Add click event to videos
    addMediaClickEvents();
}

// Extract YouTube ID from URL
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

// Format date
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

// Handle offline/online status
window.addEventListener('online', function() {
    // Reload data when coming back online
    loadDataFromStorage();
    loadPageData();
});

window.addEventListener('offline', function() {
    // Show offline indicator if needed
    console.log('App is offline');
});

// Prevent pull-to-refresh on mobile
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

// Add CSS for YouTube container
const style = document.createElement('style');
style.textContent = `
    .youtube-container {
        position: relative;
        padding-bottom: 56.25%; /* 16:9 aspect ratio */
        height: 0;
        overflow: hidden;
        max-width: 100%;
        background: #000;
    }
    
    .youtube-container iframe {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border: 0;
    }
    
    .placeholder-media {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, var(--primary-color), var(--accent-color));
        color: white;
    }
    
    .placeholder-media i {
        font-size: 3rem;
        margin-bottom: 1rem;
    }
    
    .card-touch {
        transform: scale(0.98);
    }
    
    .active-touch {
        opacity: 0.7;
    }
`;
document.head.appendChild(style);