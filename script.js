document.addEventListener('DOMContentLoaded', () => {
    // Mobile menu toggle
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    
    menuToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Load projects data from JSON file
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            // Load projects
            loadProjects(data.projects);
        })
        .catch(error => {
            console.error('Error loading data:', error);
        });
});

// Function to load projects
function loadProjects(projects) {
    const projectGrid = document.getElementById('project-grid');
    if (!projectGrid) return;
    projectGrid.innerHTML = '';

    projects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300';

        let techHTML = '';
        project.technologies.forEach(tech => {
            techHTML += `<span class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">${tech}</span>`;
        });

        projectCard.innerHTML = `
            <div class="p-6">
                <h3 class="text-xl font-semibold mb-2">${project.title}</h3>
                <p class="text-gray-600 mb-4">${project.description}</p>
                <div class="flex flex-wrap gap-2">
                    ${techHTML}
                </div>
            </div>
        `;

        projectGrid.appendChild(projectCard);
    });
}
