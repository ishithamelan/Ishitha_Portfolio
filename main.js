document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Initialize Icons ---
    lucide.createIcons();

    // --- 2. Matrix Decode Effect (Hero Title) ---
    // 1. DATA: The titles you want to show
/* --- DATA --- */
const titles = [
    "Full Stack Developer", 
    "AI/ML Enthusiast", 
    "AI Integration Specialist"
];

let titleIndex = 0;
const target = document.querySelector(".hacker-text");

if (target) {
    function runVerticalSlide() {
        // 1. PREPARE: Reset classes to default (Invisible, Top -30px)
        // Since opacity is 0, the user won't see it jump back up.
        target.classList.remove("active", "exit");
        
        // Update the text while it's invisible
        target.innerText = titles[titleIndex];

        // Small delay to ensure browser registers the reset
        setTimeout(() => {
            
            // 2. ENTER: Slide Down to Center (Add .active)
            target.classList.add("active");

            // 3. WAIT: Stay visible for 2 seconds
            setTimeout(() => {
                
                // 4. EXIT: Slide Down to Bottom (Add .exit)
                target.classList.remove("active");
                target.classList.add("exit");

                // 5. LOOP: Wait for exit animation (0.5s) then restart
                setTimeout(() => {
                    titleIndex = (titleIndex + 1) % titles.length;
                    runVerticalSlide();
                }, 500); // Matches CSS transition time

            }, 2000); // How long text stays visible

        }, 50); // Short delay to allow reset
    }

    // Start the loop
    runVerticalSlide();
}

    // --- 3. Projects Filtering Logic ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.classList.remove('hide-card');
                    card.style.opacity = '0';
                    setTimeout(() => card.style.opacity = '1', 50);
                } else {
                    card.classList.add('hide-card');

                    // If a card is hidden, pause any video inside it to avoid audio/CPU in background.
                    const hiddenVideos = card.querySelectorAll('video');
                    hiddenVideos.forEach(v => {
                        try { v.pause(); } catch (e) { /* ignore */ }
                    });
                }
            });
        });
    });

    // --- 3B. Restart project video on scroll to Projects section ---
    const projectsSection = document.getElementById('projects');
    const projectVideos = projectsSection
        ? projectsSection.querySelectorAll('video.project-video')
        : document.querySelectorAll('video.project-video');

    function restartAndPlay(video) {
        if (!video) return;

        const start = () => {
            try { video.currentTime = 0; } catch (e) { /* ignore */ }
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {});
            }
        };

        // If metadata isn't ready, wait once.
        if (video.readyState < 1) {
            video.addEventListener('loadedmetadata', start, { once: true });
            video.load();
            return;
        }

        start();
    }

    if (projectsSection && projectVideos.length && window.IntersectionObserver) {
        const projectsObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        projectVideos.forEach(restartAndPlay);
                    } else {
                        projectVideos.forEach(v => {
                            try { v.pause(); } catch (e) { /* ignore */ }
                        });
                    }
                });
            },
            { threshold: 0.35 }
        );

        projectsObserver.observe(projectsSection);
    }

    // --- 4. 3D Tilt Effect ---
    projectCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; 
            const y = e.clientY - rect.top;
            const xRotation = -((y - rect.height / 2) / rect.height * 10);
            const yRotation = ((x - rect.width / 2) / rect.width * 10);
            card.style.transform = `perspective(1000px) scale(1.02) rotateX(${xRotation}deg) rotateY(${yRotation}deg)`;
            card.style.borderColor = 'rgba(139, 92, 246, 0.4)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) scale(1) rotateX(0) rotateY(0)';
            card.style.borderColor = '#1f2937';
        });
    });

    // --- 5. Scroll Reveal Animation ---
    const observerOptions = { threshold: 0.1, rootMargin: "0px" };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    projectCards.forEach((card) => {
        if (window.IntersectionObserver) observer.observe(card);
        else card.classList.add('visible');
    });

    // --- 6. Active Navigation & Dynamic Positioning ---
    const sections = document.querySelectorAll('main, section'); 
    const navLinks = document.querySelectorAll('.nav-links a');
    const navPanel = document.querySelector('.nav-links');

    // Function to handle the move (Corner vs Center)
    function handleNavPosition() {
        if (!navPanel) return; 

        if (window.scrollY < 100) {
            // Near top: Move to CORNER
            navPanel.classList.add('nav-corner');
        } else {
            // Scrolling down: Move to CENTER
            navPanel.classList.remove('nav-corner');
        }
    }
    

    // Run immediately on load
    handleNavPosition();

    // Run whenever user scrolls
    window.addEventListener('scroll', () => {
        // A. Handle Corner/Center movement
        handleNavPosition();

        // B. Handle Active Link Highlighting
        let currentSection = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            // -200 offset helps it highlight *before* the section is fully at the top
            if (scrollY >= (sectionTop - 200)) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(currentSection)) {
                link.classList.add('active');
            }
        });
     

    // --- 7. About Me Profile Animation Trigger (Repeats on Scroll) ---
    const aboutImage = document.querySelector('.about-image-frame');

    if (aboutImage) {
        const aboutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Image is on screen: Add class to PLAY animation
                    entry.target.classList.add('zoom-active');
                } else {
                    // Image left the screen: Remove class to RESET animation
                    entry.target.classList.remove('zoom-active');
                }
            });
        }, { threshold: 0.3 }); // Trigger when 30% visible

        aboutObserver.observe(aboutImage);
    }
    });
    // --- 8. Stats Live Counter Animation (Repeats on Scroll) ---
    const counters = document.querySelectorAll('.stat-num, .exp-number');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const counter = entry.target;
            
            if (entry.isIntersecting) {
                // --- A. START COUNTING ---
                const target = +counter.getAttribute('data-target');
                const speed = 200; 

                const updateCount = () => {
                    // Check if we are still visible before continuing (prevents glitches)
                    if (!counter.classList.contains('counting')) return;

                    const count = +counter.innerText.replace('+', '');
                    const inc = target / speed;

                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc) + "+";
                        setTimeout(updateCount, 150);
                    } else {
                        counter.innerText = target + "+";
                    }
                };

                // Add a class to flag that we are currently counting
                counter.classList.add('counting');
                updateCount();
                
            } else {
                // --- B. RESET WHEN SCROLLING AWAY ---
                // Remove the flag and reset text to 0+ so it can run again later
                counter.classList.remove('counting');
                counter.innerText = "0+";
            }
        });
    }, { threshold: 0.5 }); 

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });

    // --- 9. Skills Staggered Animation ---
    const skillSection = document.querySelector('#skills');
    const skillCards = document.querySelectorAll('.skill-card');

    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Loop through all cards and add class with a delay
                skillCards.forEach((card, index) => {
                    setTimeout(() => {
                        card.classList.add('skill-visible');
                    }, index * 100); // 100ms delay between each card
                });
                
                // Stop watching once triggered
                skillsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    if (skillSection) {
        skillsObserver.observe(skillSection);
    }
    // --- 9. Skills: Staggered Reveal & Spotlight Effect ---
    const skillCategories = document.querySelectorAll('.skill-category');
    const skillsSection = document.querySelector('.skills-section');

    // A. The Staggered "Pop-up" Animation
    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Animate each box one by one with a delay
                skillCategories.forEach((cat, index) => {
                    setTimeout(() => {
                        cat.classList.add('visible');
                    }, index * 150); // 150ms delay between cards
                });
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    if (skillsSection) {
        skillObserver.observe(skillsSection);
    }

    // B. The "Spotlight" Mouse Tracking
    // This moves the glow effect to follow your cursor
    skillCategories.forEach(card => {
        card.onmousemove = e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        };
    });
    

 // --- NEWS FEED SLIDER LOGIC -
    
    // 1. NEWS DATA
    // 1. NEWS DATA (Your existing data)
const newsData = [
    {
        title: "Published in Sunday Times",
        desc: "My mobile application project was recognized and featured in the national 'Sunday Times' newspaper, highlighting its impact on school digitalization and educational tech trends in Sri Lanka.",
        category: "Press Feature",
        date: "16 Nov 2025",
        location: "National Newspaper",
        img: "Assets/recognition.png",
        linkRead: "https://www.sundaytimes.lk/251116/education/delta-gemunupura-college-receives-new-school-management-system-from-scu-students-620935.html",
        linkSocial: ""
    },
    {
        title: "Delta Gamunupura Handover",
        desc: "Successfully deployed the ERP system at Delta Gamunupura College. The official handover ceremony marked the transition of the school's operations to the new digital platform.",
        category: "Major Milestone",
        date: "28 Oct 2025",
        location: "Delta Gamunupura College",
        img: "Assets/delta.jpg",
        linkSocial: "https://www.linkedin.com/feed/update/urn:li:activity:7389895214708088832/"
    },
    {
        title: "IFS Colombo Field Visit",
        desc: "Visited the IFS Colombo headquarters for an industry immersion session. Gained valuable insights into enterprise-scale software architecture and global engineering standards.",
        category: "Industry Event",
        date: "30 Sep 2025",
        location: "Orion Towers 1, Level 18, 752, Dr. Danister De Silva Mawatha, Colombo 9",
        img: "Assets/ishithaIFS.jpg",
        linkSocial: "https://www.linkedin.com/feed/update/urn:li:activity:7389888028737122304/"
    }
];

// 2. SELECT ELEMENTS
const nTitle = document.getElementById('n-title');
const nDesc = document.getElementById('n-desc');
const nCat = document.getElementById('n-cat');
const nDate = document.getElementById('n-date');
const nLoc = document.getElementById('n-loc');
const nImage = document.getElementById('n-image');
const btnRead = document.getElementById('btn-read');
const btnSocial = document.getElementById('btn-social');

const prevBtn = document.getElementById('prevNews');
const nextBtn = document.getElementById('nextNews');
// Select the main container so we can pause when mouse is over it
const showcaseContainer = document.querySelector('.news-showcase'); 

let currentIndex = 0;
let autoSlideInterval; // Variable to hold the timer

// 3. RENDER FUNCTION
function loadNews(index) {
    const img = document.querySelector('.news-img');
    if (img) img.style.opacity = '0'; // Fade out

    setTimeout(() => {
        const item = newsData[index];

        // Update Text
        if (nTitle) nTitle.textContent = item.title;
        if (nDesc) nDesc.textContent = item.desc;
        if (nCat) nCat.textContent = item.category;
        if (nDate) nDate.textContent = item.date;
        if (nLoc) nLoc.textContent = item.location;

        // Update Image & Links
        if (nImage) nImage.src = item.img;

        // Handle Read Me Link
        if (btnRead) {
            if (item.linkRead && item.linkRead !== "") {
                btnRead.style.display = "flex";
                btnRead.href = item.linkRead;
            } else {
                btnRead.style.display = "none";
            }
        }

        // Handle Social Link
        if (btnSocial) {
            if (item.linkSocial && item.linkSocial !== "") {
                btnSocial.style.display = "flex";
                btnSocial.href = item.linkSocial;
            } else {
                btnSocial.style.display = "none";
            }
        }

        if (img) img.style.opacity = '1'; // Fade in
    }, 200);
}

// 4. AUTOMATIC SLIDER LOGIC (NEW PART)
function startAutoSlide() {
    // Clear any existing timer just in case
    clearInterval(autoSlideInterval);
    
    // Set a new timer to run every 4000ms (4 seconds)
    autoSlideInterval = setInterval(() => {
        // Move to next slide
        currentIndex = (currentIndex + 1) % newsData.length;
        loadNews(currentIndex);
    }, 3500); 
}

function stopAutoSlide() {
    clearInterval(autoSlideInterval);
}

// 5. BUTTON LISTENERS
if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        stopAutoSlide(); // Stop timer so it doesn't double jump
        currentIndex = (currentIndex + 1) % newsData.length;
        loadNews(currentIndex);
        startAutoSlide(); // Restart timer
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        stopAutoSlide();
        currentIndex = (currentIndex - 1 + newsData.length) % newsData.length;
        loadNews(currentIndex);
        startAutoSlide();
    });
}

// 6. PAUSE ON HOVER (Optional but recommended)
if (showcaseContainer) {
    showcaseContainer.addEventListener('mouseenter', stopAutoSlide); // Pause
    showcaseContainer.addEventListener('mouseleave', startAutoSlide); // Resume
}

// 7. INITIALIZE
if (document.querySelector('.news-showcase')) {
    loadNews(0);
    startAutoSlide(); // Start the automatic movement
}



/* --- 8. Mobile Menu Toggle Logic --- */
 window.addEventListener('load', function() {
        console.log("Mobile Script Loaded");
        
        const btn = document.querySelector('.cyber-toggle');
        const menu = document.querySelector('.nav-links');

        if (btn && menu) {
            // Remove existing event listeners by cloning
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            // Add clean click event
            newBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                console.log("Button Clicked!"); // Debug message
                
                // Toggle Classes
                newBtn.classList.toggle('active');
                menu.classList.toggle('mobile-open');
                
                // Debug: Alert if it's working but invisible
                // alert("Clicked! Menu should be open."); 
            });

            // Close when clicking a link
            const links = menu.querySelectorAll('a');
            links.forEach(link => {
                link.addEventListener('click', () => {
                    newBtn.classList.remove('active');
                    menu.classList.remove('mobile-open');
                });
            });
            
            console.log("Mobile Menu Initialized Successfully");
        } else {
            console.error("Mobile Menu Elements NOT Found! Check HTML class names.");
        }
    });
/* =========================================
   1. SEND TO GOOGLE SHEETS + ANIMATION
   ========================================= */

function simulateSending(form) {
    const btn = form.querySelector('button');
    const btnText = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loading-bar');

    // Start "Sending" Animation
    btnText.innerText = "ESTABLISHING UPLINK...";
    btn.style.opacity = "0.8";
    btn.style.cursor = "wait";
    loader.style.width = "30%";

    // Prepare Data
    const data = new FormData(form);

    // *** PASTE YOUR GOOGLE SCRIPT URL BELOW ***
    const scriptURL = 'https://script.google.com/macros/s/AKfycbwRLwNRzmTaMvelwJhodOMUAUFRE-WwZ-qwl3XrX5cfus0oKh60reFxX1Df5pR2Jups/exec';

    fetch(scriptURL, { 
        method: 'POST', 
        body: data
    })
    .then(response => {
        // Success Animation
        loader.style.width = "100%";
        
        setTimeout(() => {
            btnText.innerText = "DATA SECURED TO DRIVE"; 
            btn.style.borderColor = "#00ff00"; 
            btn.style.color = "#00ff00";
            loader.style.background = "#00ff00"; 
            
            form.reset(); 
            
            // Reset button after 4 seconds
            setTimeout(() => {
                resetButton(btn, btnText, loader);
            }, 4000);
        }, 800);
    })
    .catch(error => {
        console.error('Error!', error.message);
        handleError(btnText, btn, loader);
    });
}

// Helper: Reset button
function resetButton(btn, btnText, loader) {
    btnText.innerText = "INITIALIZE UPLOAD";
    // Ensure these match your CSS variables or use hex codes
    btn.style.borderColor = "var(--neon-purple)"; 
    btn.style.color = "var(--neon-purple)";
    btn.style.cursor = "pointer";
    btn.style.opacity = "1";
    loader.style.width = "0%";
    loader.style.background = "var(--neon-purple)";
}

// Helper: Error State
function handleError(btnText, btn, loader) {
    loader.style.background = "#ff003c"; 
    loader.style.width = "100%";
    btn.style.borderColor = "#ff003c";
    btn.style.color = "#ff003c";
    btnText.innerText = "CONNECTION FAILED";
    
    setTimeout(() => {
        resetButton(btn, btnText, loader);
    }, 3000);
}
    const form = document.querySelector('form');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page reload
            simulateSending(form); // Run your animation
        });
    }
});
 
