/* ============================================
   PORTFOLIO WEBSITE - MAIN JAVASCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    // ============================================
    // DOM ELEMENT REFERENCES
    // ============================================
    const body = document.body;
    const simpleModeSection = document.getElementById('simple-mode');
    const appCards = document.querySelectorAll('.app-card');
    const modalOverlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('modal');
    const modalCloseBtn = document.getElementById('modal-close');
    const modalContent = document.getElementById('modal-content');
    const contentSections = document.getElementById('content-sections');

    // ============================================
    // STATE MANAGEMENT VARIABLES
    // ============================================
    let lastFocusedElement = null; // For accessibility - restore focus after modal closes
    let currentGalleryIndex = 0; // Track current image in gallery
    let currentProjectImages = []; // Store current project's images
    let portfolioSwiper = null; // Swiper instance for portfolio

    // ============================================
    // MODAL FUNCTIONS
    // ============================================
    
    /**
     * Opens a modal by cloning content from hidden sections
     * @param {string} target - The ID of the section to display
     */
    function openModal(target) {
        // Store current focused element for accessibility
        lastFocusedElement = document.activeElement;

        // Find the source section to clone
        const sourceSection = contentSections && contentSections.querySelector('#' + target);
        if (!sourceSection) return;

        // Clone the section and prepare it for modal
        const cloned = sourceSection.cloneNode(true);
        cloned.removeAttribute('id'); // Remove ID to avoid duplicates
        cloned.classList.remove('casual-section'); // Remove unused class

        // Clear previous content and add new content
        modalContent.innerHTML = '';
        modalContent.appendChild(cloned);
        
        // Initialize specific functionality based on modal type
        if (target === 'portfolio') {
            setTimeout(() => {
                initializePortfolioSwiper(cloned);
            }, 100);
        }
        
        if (target === 'skills') {
            setTimeout(() => {
                initializeSkillsInteractivity(cloned);
            }, 100);
        }
        
        // Show the modal
        modalOverlay.classList.add('active');
        modal.focus();
    }

    // ============================================
    // SKILLS INTERACTIVITY FUNCTIONS
    // ============================================
    
    /**
     * Initializes the interactive skills showcase
     * @param {HTMLElement} modalContent - The modal content container
     */
    function initializeSkillsInteractivity(modalContent) {
        // Get all necessary DOM elements
        const logosTrack = modalContent.querySelector('#logosTrack');
        const detailArea = modalContent.querySelector('#detailArea');
        const detailContent = modalContent.querySelector('#detailContent');
        const defaultMessage = modalContent.querySelector('#defaultMessage');
        const logoItems = modalContent.querySelectorAll('.logo-item');
        const skillDetails = modalContent.querySelectorAll('.skill-detail');
        const logosContainer = modalContent.querySelector('#logosContainer');

        // Exit if required elements are missing
        if (!logosTrack || !detailArea || !detailContent) return;

        // State variables for animation control
        let isAnimationPaused = false;
        let currentSkill = null;
        let scrollTimeout;

        /**
         * Pauses the scrolling animation
         */
        function pauseAnimation() {
            logosTrack.classList.add('paused');
            isAnimationPaused = true;
        }

        /**
         * Resumes the scrolling animation and resets to default state
         */
        function resumeAnimation() {
            if (isAnimationPaused) {
                logosTrack.classList.remove('paused');
                isAnimationPaused = false;
                
                // Hide current skill detail and show default message
                if (currentSkill) {
                    const skillDetailElement = modalContent.querySelector(`#skillDetail${currentSkill.charAt(0).toUpperCase() + currentSkill.slice(1)}`);
                    if (skillDetailElement) {
                        skillDetailElement.classList.remove('show');
                    }
                    currentSkill = null;
                }
                if (defaultMessage) {
                    defaultMessage.style.display = 'block';
                }
            }
        }

        // Add click event listeners to logo items
        logoItems.forEach(item => {
            item.addEventListener('click', function() {
                const skillId = this.getAttribute('data-skill');
                const capitalizedSkill = skillId.charAt(0).toUpperCase() + skillId.slice(1);
                const skillDetailElement = modalContent.querySelector(`#skillDetail${capitalizedSkill}`);

                if (skillDetailElement) {
                    // Pause animation and show skill details
                    pauseAnimation();

                    // Fade out current content
                    detailContent.classList.add('fade-out');

                    setTimeout(() => {
                        // Hide default message
                        if (defaultMessage) {
                            defaultMessage.style.display = 'none';
                        }
                        
                        // Hide all other skill details
                        skillDetails.forEach(detail => detail.classList.remove('show'));
                        
                        // Show selected skill detail
                        skillDetailElement.classList.add('show');
                        currentSkill = skillId;
                        
                        // Fade in new content
                        detailContent.classList.remove('fade-out');
                    }, 150);
                }
            });
        });

        // Resume animation when clicking outside detail area or logos
        modalContent.addEventListener('click', function(e) {
            if (isAnimationPaused && 
                !detailArea.contains(e.target) && 
                !Array.from(logoItems).some(item => item.contains(e.target))) {
                resumeAnimation();
            }
        });

        // Handle manual scrolling: pause animation temporarily
        if (logosContainer) {
            logosContainer.addEventListener('scroll', function() {
                if (!isAnimationPaused) {
                    logosTrack.style.animationPlayState = 'paused';

                    clearTimeout(scrollTimeout);
                    scrollTimeout = setTimeout(() => {
                        if (!isAnimationPaused) {
                            logosTrack.style.animationPlayState = 'running';
                        }
                    }, 150);
                }
            });
        }
    }

    // ============================================
    // PORTFOLIO SWIPER FUNCTIONS
    // ============================================
    
    /**
     * Initializes Swiper carousel for portfolio section
     * @param {HTMLElement} modalContent - The modal content container
     */
    function initializePortfolioSwiper(modalContent) {
        // Define project data with different images for each project
        const projectsData = [
            {
                title: "INVESTOS",
                images: ["images/Screenshot 2025-10-01 071415.png", "images/Screenshot 2025-10-01 071324.png"]
            },
            {
                title: "Project Two", 
                images: ["images/Screenshot 2025-10-01 071324.png", "images/Screenshot 2025-10-01 071415.png"]
            }
        ];
        
        // Add click event listeners to portfolio image areas for gallery
        const imageAreas = modalContent.querySelectorAll('.portfolio-image-area');
        imageAreas.forEach((imageArea, index) => {
            imageArea.addEventListener('click', () => {
                // Use the specific project's images based on the slide index
                const projectData = projectsData[index] || projectsData[0];
                openImageGallery(projectData.images, 0);
            });
        });
        
        // Initialize Swiper if library is available
        if (typeof Swiper !== 'undefined') {
            portfolioSwiper = new Swiper(modalContent.querySelector('.portfolio-swiper'), {
                loop: true,
                autoplay: {
                    delay: 3000,
                    disableOnInteraction: false,
                },
                navigation: {
                    nextEl: modalContent.querySelector('.swiper-button-next'),
                    prevEl: modalContent.querySelector('.swiper-button-prev'),
                },
                speed: 600,
                on: {
                    slideChange: function() {
                        // Update click handlers when slide changes
                        const currentSlideIndex = this.realIndex;
                        const currentImageArea = this.slides[this.activeIndex].querySelector('.portfolio-image-area');
                        if (currentImageArea) {
                            // Remove existing click listeners and add new one
                            const newImageArea = currentImageArea.cloneNode(true);
                            currentImageArea.parentNode.replaceChild(newImageArea, currentImageArea);
                            
                            newImageArea.addEventListener('click', () => {
                                const projectData = projectsData[currentSlideIndex] || projectsData[0];
                                openImageGallery(projectData.images, 0);
                            });
                        }
                    }
                }
            });
            
            // Pause autoplay on hover for better user control
            modalContent.querySelector('.portfolio-swiper').addEventListener('mouseenter', () => {
                if (portfolioSwiper) {
                    portfolioSwiper.autoplay.stop();
                }
            });
            
            // Resume autoplay when mouse leaves
            modalContent.querySelector('.portfolio-swiper').addEventListener('mouseleave', () => {
                if (portfolioSwiper) {
                    portfolioSwiper.autoplay.start();
                }
            });
        }
    }

    // ============================================
    // IMAGE GALLERY FUNCTIONS
    // ============================================
    
    /**
     * Opens an image gallery modal
     * @param {Array} images - Array of image URLs
     * @param {number} startIndex - Starting image index
     */
    function openImageGallery(images, startIndex) {
        currentProjectImages = images;
        currentGalleryIndex = startIndex;
        
        // Create gallery overlay
        const galleryOverlay = document.createElement('div');
        galleryOverlay.className = 'gallery-overlay';
        
        // Create gallery modal
        const galleryModal = document.createElement('div');
        galleryModal.className = 'gallery-modal';
        
        // Create close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'gallery-close';
        closeBtn.innerHTML = '✕';
        closeBtn.addEventListener('click', () => {
            galleryOverlay.classList.remove('active');
            setTimeout(() => {
                document.body.removeChild(galleryOverlay);
            }, 300);
        });
        
        // Create image container
        const imageContainer = document.createElement('div');
        imageContainer.className = 'gallery-image-container';
        imageContainer.innerHTML = `<img src="${images[startIndex]}" alt="Project Image">`;
        
        // Create thumbnails for navigation
        const thumbnailsDiv = document.createElement('div');
        thumbnailsDiv.className = 'gallery-thumbnails';
        
        images.forEach((image, index) => {
            const thumb = document.createElement('div');
            thumb.className = `gallery-thumbnail ${index === startIndex ? 'active' : ''}`;
            thumb.innerHTML = `<img src="${image}" alt="Thumbnail ${index + 1}">`;
            thumb.addEventListener('click', () => {
                currentGalleryIndex = index;
                updateGallery(imageContainer, thumbnailsDiv);
            });
            thumbnailsDiv.appendChild(thumb);
        });
        
        // Assemble and show gallery
        galleryModal.appendChild(closeBtn);
        galleryModal.appendChild(imageContainer);
        galleryModal.appendChild(thumbnailsDiv);
        galleryOverlay.appendChild(galleryModal);
        document.body.appendChild(galleryOverlay);
        
        // Trigger show animation
        setTimeout(() => {
            galleryOverlay.classList.add('active');
        }, 10);
    }

    /**
     * Updates the gallery display when thumbnail is clicked
     * @param {HTMLElement} imageContainer - Main image container
     * @param {HTMLElement} thumbnailsDiv - Thumbnails container
     */
    function updateGallery(imageContainer, thumbnailsDiv) {
        if (imageContainer && thumbnailsDiv) {
            // Update main image
            imageContainer.innerHTML = `<img src="${currentProjectImages[currentGalleryIndex]}" alt="Project Image">`;
            
            // Update active thumbnail
            const thumbnails = thumbnailsDiv.querySelectorAll('.gallery-thumbnail');
            thumbnails.forEach((thumb, index) => {
                if (index === currentGalleryIndex) {
                    thumb.classList.add('active');
                } else {
                    thumb.classList.remove('active');
                }
            });
        }
    }

    /**
     * Closes the modal and cleans up
     */
    function closeModal() {
        // Destroy Swiper instance if it exists
        if (portfolioSwiper) {
            portfolioSwiper.destroy(true, true);
            portfolioSwiper = null;
        }
        
        // Hide modal
        modalOverlay.classList.remove('active');
        
        // Restore focus for accessibility
        if (lastFocusedElement && lastFocusedElement.focus) {
            lastFocusedElement.focus();
        }
    }

    // ============================================
    // EVENT LISTENERS SETUP
    // ============================================

    /**
     * Initialize all event listeners when DOM is ready
     */
    function initializeEventListeners() {
        // Handle Contact button in header
        const contactMeBtn = document.querySelector('.menu-btn[data-target="contact"]');
        if (contactMeBtn) {
            contactMeBtn.addEventListener('click', () => {
                openModal('contact');
            });
        }

        // Handle app card clicks (both mouse and keyboard)
        appCards.forEach(card => {
            // Mouse click
            card.addEventListener('click', () => {
                const target = card.getAttribute('data-target');
                openModal(target);
            });
            
            // Keyboard accessibility (Enter/Space)
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault(); // Prevent default scroll
                    const target = card.getAttribute('data-target');
                    openModal(target);
                }
            });
        });

        // Delegate clicks for dynamically added cards in hero section
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.cards-ring .app-card');
            if (!btn) return;
            const target = btn.getAttribute('data-target');
            openModal(target);
        });

        // Modal closing events
        modalCloseBtn.addEventListener('click', closeModal);
        
        // Close modal when clicking outside
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
        
        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
                closeModal();
            }
        });

        // Prevent background scroll when modal is open
        modalOverlay.addEventListener('wheel', (e) => {
            e.stopPropagation();
        }, { passive: false });

        // Enhanced contact form handling
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'contact-form') {
                e.preventDefault();
                
                // Validate required fields
                const inputs = e.target.querySelectorAll('input[required], textarea[required]');
                let isValid = true;

                inputs.forEach(input => {
                    if (!input.value.trim()) {
                        isValid = false;
                    }
                });

                // Show success message if form is valid
                if (isValid) {
                    const toast = document.createElement('div');
                    toast.className = 'toast';
                    toast.innerHTML = '✅ Message sent successfully!';
                    document.body.appendChild(toast);

                    setTimeout(() => {
                        toast.remove();
                    }, 3000);

                    e.target.reset();
                }
            }
        });
    }

    // Initialize all event listeners
    initializeEventListeners();
});