// Resume Builder Main JavaScript
class ResumeBuilder {
    constructor() {
        this.resumeData = {
            basics: {
                name: '',
                headline: '',
                email: '',
                phone: '',
                website: '',
                location: '',
                picture: null
            },
            summary: '',
            experience: [],
            education: [],
            skills: [],
            languages: [],
            awards: [],
            references: []
        };
        
        this.currentTemplate = localStorage.getItem('currentTemplate') || 'executive';
        this.currentTheme = localStorage.getItem('currentTheme') || 'navy';
        this.currentFont = localStorage.getItem('currentFont') || 'Inter';
        this.zoomLevel = 1;
        this.autoSaveTimer = null;
        
        this.init();
    }

    init() {
        this.initializeEventListeners();
        this.initializeAnimations();
        this.loadSavedData();
        this.setupAutoSave();
        this.initializeDefaultSections();
        this.initializeSectionToggles(); 
        this.updatePreview();
    }

    initializeEventListeners() {
        document.getElementById('darkModeToggle')?.addEventListener('click', this.toggleDarkMode.bind(this));
        document.getElementById('exportBtn')?.addEventListener('click', this.showExportModal.bind(this));
        document.getElementById('addSectionBtn')?.addEventListener('click', this.promptAddSection.bind(this));

        document.querySelectorAll('.section-header').forEach(header => {
            header.addEventListener('click', this.toggleSection.bind(this));
        });

        ['fullName', 'headline', 'email', 'phone', 'website', 'location'].forEach(field => {
            document.getElementById(field)?.addEventListener('input', this.updateBasicInfo.bind(this));
        });

        document.getElementById('profileUpload')?.addEventListener('click', this.triggerFileUpload.bind(this));
        
        document.querySelectorAll('.toolbar-btn').forEach(btn => {
            btn.addEventListener('click', this.formatText.bind(this));
        });

        const summaryEditor = document.getElementById('summaryEditor');
        if (summaryEditor) {
            summaryEditor.addEventListener('input', this.updateSummary.bind(this));
            summaryEditor.addEventListener('paste', this.handlePaste.bind(this));
        }

        document.getElementById('addExperienceBtn')?.addEventListener('click', (e) => { e.stopPropagation(); this.addExperienceEntry(); });
        document.getElementById('addSkillBtn')?.addEventListener('click', (e) => { e.stopPropagation(); this.addSkillEntry(); });
        document.getElementById('addEducationBtn')?.addEventListener('click', (e) => { e.stopPropagation(); this.addEducationEntry(); });
        
        document.getElementById('experienceList')?.addEventListener('change', this.handleDynamicInputChange.bind(this));
        document.getElementById('skillsList')?.addEventListener('change', this.handleDynamicInputChange.bind(this));
        document.getElementById('educationList')?.addEventListener('change', this.handleDynamicInputChange.bind(this));
        document.getElementById('experienceList')?.addEventListener('click', this.handleDynamicRemove.bind(this));
        document.getElementById('skillsList')?.addEventListener('click', this.handleDynamicRemove.bind(this));
        document.getElementById('educationList')?.addEventListener('click', this.handleDynamicRemove.bind(this));


        document.querySelectorAll('.template-card').forEach(card => {
            card.addEventListener('click', this.selectTemplate.bind(this));
        });

        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', this.selectTheme.bind(this));
        });

        document.getElementById('fontSelector')?.addEventListener('change', this.selectFont.bind(this));

        document.getElementById('zoomIn')?.addEventListener('click', () => this.adjustZoom(0.1));
        document.getElementById('zoomOut')?.addEventListener('click', () => this.adjustZoom(-0.1));

        document.getElementById('linkedinImportBtn')?.addEventListener('click', this.importFromLinkedIn.bind(this));
        document.getElementById('jsonImportBtn')?.addEventListener('click', this.importFromJSON.bind(this));

        document.getElementById('exportPDF')?.addEventListener('click', () => this.showExportModal());
        document.getElementById('exportDOCX')?.addEventListener('click', () => this.showExportModal());
        document.getElementById('exportTXT')?.addEventListener('click', () => this.showExportModal());
        
        document.getElementById('aiSummaryBtn')?.addEventListener('click', this.showAIModal.bind(this));
        document.getElementById('aiAssistantBtn')?.addEventListener('click', this.showAIAssistant.bind(this));
        document.getElementById('generateSummary')?.addEventListener('click', this.generateAISummary.bind(this));

        document.getElementById('aiModal')?.addEventListener('click', (e) => { if (e.target.id === 'aiModal' || e.target.closest('#closeAIModal')) this.hideAIModal(); });
        document.getElementById('exportModal')?.addEventListener('click', (e) => { if (e.target.id === 'exportModal' || e.target.closest('#closeExportModal')) this.hideExportModal(); });
        document.getElementById('confirmExport')?.addEventListener('click', this.confirmExport.bind(this));
    }
    
    handleDynamicInputChange(event) {
        const target = event.target;
        const entryId = parseInt(target.closest('[data-entry-id]').dataset.entryId);
        const field = target.dataset.field;
        const listId = target.closest('[data-list-id]').id;
        let list = this.resumeData[listId.replace('List', '')];

        const entry = list.find(e => e.id === entryId);
        if (entry) {
            entry[field] = target.value;
            if (listId === 'skillsList') {
                this.renderSkillEntries();
            }
            this.updatePreview();
            this.scheduleAutoSave();
        }
    }
    
    handleDynamicRemove(event) {
        const button = event.target.closest('[data-action="remove"]');
        if (button) {
            const entryId = parseInt(button.closest('[data-entry-id]').dataset.entryId);
            const listId = button.closest('[data-list-id]').id;
            const listName = listId.replace('List', '');

            this.resumeData[listName] = this.resumeData[listName].filter(e => e.id !== entryId);
            
            if (listName === 'experience') this.renderExperienceEntries();
            if (listName === 'skills') this.renderSkillEntries();
            if (listName === 'education') this.renderEducationEntries();
            
            this.updatePreview();
            this.scheduleAutoSave();
        }
    }
    
    initializeSectionToggles() {
        document.querySelectorAll('.section-header').forEach(header => {
            const section = header.dataset.section;
            const content = document.getElementById(`${section}-content`);
            const arrow = header.querySelector('svg');

            if (section !== 'basics' && section !== 'summary') {
                 content.style.display = 'none';
                 arrow.style.transform = 'rotate(-90deg)';
            }
        });
    }

    initializeAnimations() {
        if (document.getElementById('hero-text')) {
            new Typed('#hero-text', {
                strings: [
                    'Build Your Professional Resume',
                    'Create ATS-Friendly Resumes',
                    'Land Your Dream Job',
                    'Stand Out to Recruiters'
                ],
                typeSpeed: 50,
                backSpeed: 30,
                backDelay: 2000,
                loop: true
            });
        }

        anime({
            targets: '.glass-effect',
            opacity: [0, 1],
            translateY: [20, 0],
            delay: anime.stagger(200),
            duration: 800,
            easing: 'easeOutQuart'
        });
    }

    toggleSection(event) {
        const header = event.currentTarget;
        const section = header.dataset.section;
        const content = document.getElementById(`${section}-content`);
        const arrow = header.querySelector('svg');

        if (content.style.display === 'none' || content.style.display === '') {
            content.style.display = 'block';
            arrow.style.transform = 'rotate(0deg)';
            anime({
                targets: content,
                opacity: [0, 1],
                translateY: [-10, 0],
                duration: 300,
                easing: 'easeOutQuart'
            });
        } else {
            anime({
                targets: content,
                opacity: [1, 0],
                translateY: [0, -10],
                duration: 300,
                easing: 'easeOutQuart',
                complete: () => {
                    content.style.display = 'none';
                }
            });
            arrow.style.transform = 'rotate(-90deg)';
        }
    }
    
    promptAddSection() {
        const newSections = ['Languages', 'Awards', 'Projects', 'References'];
        this.showNotification(`Feature coming soon! Available sections: ${newSections.join(', ')}.`, 'info');
    }

    updateBasicInfo() {
        this.resumeData.basics = {
            name: document.getElementById('fullName').value,
            headline: document.getElementById('headline').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            website: document.getElementById('website').value,
            location: document.getElementById('location').value,
            picture: this.resumeData.basics.picture
        };
        this.updatePreview();
        this.scheduleAutoSave();
    }

    triggerFileUpload() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.resumeData.basics.picture = e.target.result;
                    this.updateProfileUpload();
                    this.updatePreview();
                    this.scheduleAutoSave();
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    }

    updateProfileUpload() {
        const uploadArea = document.getElementById('profileUpload');
        if (this.resumeData.basics.picture) {
            uploadArea.innerHTML = `
                <img src="${this.resumeData.basics.picture}" alt="Profile" class="w-16 h-16 rounded-full mx-auto mb-2 object-cover">
                <p class="text-sm text-gray-600">Click to change photo</p>
            `;
        }
    }

    formatText(event) {
        event.preventDefault();
        const command = event.currentTarget.dataset.command;
        document.execCommand(command, false, null);
        
        document.querySelectorAll('.toolbar-btn').forEach(btn => {
            const btnCommand = btn.dataset.command;
             if (document.queryCommandState(btnCommand)) {
                 btn.classList.add('active');
             } else {
                 btn.classList.remove('active');
             }
        });
        
        this.updateSummary();
    }

    updateSummary() {
        const summaryEditor = document.getElementById('summaryEditor');
        this.resumeData.summary = summaryEditor.innerHTML;
        this.updatePreview();
        this.scheduleAutoSave();
    }

    handlePaste(event) {
        event.preventDefault();
        const text = event.clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text);
    }

    addExperienceEntry(data = {}) {
        const entry = { id: Date.now(), company: data.company || '', position: data.position || '', startDate: data.startDate || '', endDate: data.endDate || '', description: data.description || '', current: data.current || false };
        this.resumeData.experience.push(entry);
        this.renderExperienceEntries();
        this.updatePreview();
        this.scheduleAutoSave();
    }

    renderExperienceEntries() {
        const container = document.getElementById('experienceList');
        container.innerHTML = '';

        this.resumeData.experience.forEach((entry, index) => {
            const entryElement = document.createElement('div');
            entryElement.className = 'border border-gray-200 rounded-lg p-4';
            entryElement.dataset.entryId = entry.id;
            entryElement.dataset.listId = 'experienceList';
            
            entryElement.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <h5 class="font-medium text-gray-900">Experience ${index + 1}</h5>
                    <button data-action="remove" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                    </button>
                </div>
                <div class="space-y-3">
                    <input type="text" placeholder="Company Name" value="${entry.company}" data-field="company"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <input type="text" placeholder="Position Title" value="${entry.position}" data-field="position"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <div class="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="Start Date" value="${entry.startDate}" data-field="startDate"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <input type="text" placeholder="End Date" value="${entry.endDate}" data-field="endDate"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                    <textarea placeholder="Job Description and Achievements" rows="3" data-field="description"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">${entry.description}</textarea>
                </div>
            `;
            container.appendChild(entryElement);
        });
    }
    
    addSkillEntry(data = {}) {
        const entry = { id: Date.now(), name: data.name || '', level: data.level || 50 };
        this.resumeData.skills.push(entry);
        this.renderSkillEntries();
        this.updatePreview();
        this.scheduleAutoSave();
    }

    renderSkillEntries() {
        const container = document.getElementById('skillsList');
        container.innerHTML = '';

        this.resumeData.skills.forEach((skill, index) => {
            const entryElement = document.createElement('div');
            entryElement.className = 'border border-gray-200 rounded-lg p-3';
            entryElement.dataset.entryId = skill.id; 
            entryElement.dataset.listId = 'skillsList';

            entryElement.innerHTML = `
                <div class="flex justify-between items-center mb-2">
                    <input type="text" placeholder="Skill Name" value="${skill.name}" data-field="name"
                            class="flex-1 px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <button data-action="remove" class="ml-2 text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                    </button>
                </div>
                <div class="skill-bar">
                    <div class="skill-progress" style="width: ${skill.level}%"></div>
                </div>
                <input type="range" min="0" max="100" value="${skill.level}" data-field="level"
                        class="w-full mt-2">
            `;
            container.appendChild(entryElement);
        });
    }

    addEducationEntry(data = {}) {
        const entry = { id: Date.now(), institution: data.institution || '', degree: data.degree || '', field: data.field || '', graduationDate: data.graduationDate || '', gpa: data.gpa || '', honors: data.honors || '' };
        this.resumeData.education.push(entry);
        this.renderEducationEntries();
        this.updatePreview();
        this.scheduleAutoSave();
    }

    renderEducationEntries() {
        const container = document.getElementById('educationList');
        container.innerHTML = '';

        this.resumeData.education.forEach((entry, index) => {
            const entryElement = document.createElement('div');
            entryElement.className = 'border border-gray-200 rounded-lg p-4';
            entryElement.dataset.entryId = entry.id; 
            entryElement.dataset.listId = 'educationList';

            entryElement.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <h5 class="font-medium text-gray-900">Education ${index + 1}</h5>
                    <button data-action="remove" class="text-red-500 hover:text-red-700">
                        <svg class="w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                    </button>
                </div>
                <div class="space-y-3">
                    <input type="text" placeholder="Institution Name" value="${entry.institution}" data-field="institution"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <div class="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="Degree" value="${entry.degree}" data-field="degree"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <input type="text" placeholder="Field of Study" value="${entry.field}" data-field="field"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                        <input type="text" placeholder="Graduation Date" value="${entry.graduationDate}" data-field="graduationDate"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <input type="text" placeholder="GPA (Optional)" value="${entry.gpa}" data-field="gpa"
                                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    </div>
                    <input type="text" placeholder="Honors & Awards (Optional)" value="${entry.honors}" data-field="honors"
                            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                </div>
            `;
            container.appendChild(entryElement);
        });
    }

    selectTemplate(event) {
        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('border-blue-500');
            card.classList.add('border-gray-200');
        });

        const card = event.currentTarget;
        card.classList.remove('border-gray-200');
        card.classList.add('border-blue-500');

        this.currentTemplate = card.dataset.template;
        localStorage.setItem('currentTemplate', this.currentTemplate);
        this.updatePreview();
        this.scheduleAutoSave();
    }

    selectTheme(event) {
        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.classList.remove('active');
        });

        event.currentTarget.classList.add('active');
        this.currentTheme = event.currentTarget.dataset.theme;
        localStorage.setItem('currentTheme', this.currentTheme);
        this.updatePreview();
        this.scheduleAutoSave();
    }

    selectFont(event) {
        this.currentFont = event.target.value;
        localStorage.setItem('currentFont', this.currentFont);
        this.updatePreview();
        this.scheduleAutoSave();
    }

    adjustZoom(delta) {
        this.zoomLevel = Math.max(0.5, Math.min(1.5, this.zoomLevel + delta));
        document.getElementById('zoomLevel').textContent = Math.round(this.zoomLevel * 100) + '%';
        
        const container = document.querySelector('.preview-container');
        container.style.transform = `scale(${this.zoomLevel})`;
    }

    updatePreview() {
        const preview = document.getElementById('resumePreview');
        const themeColors = this.getThemeColors();
        
        preview.innerHTML = this.generatePreviewHTML(themeColors);
        
        anime({
            targets: preview,
            opacity: [0.7, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
    }

    getThemeColors() {
        const themes = {
            navy: { primary: '#1e3a8a', secondary: '#374151', accent: '#3b82f6' },
            green: { primary: '#059669', secondary: '#374151', accent: '#10b981' },
            blue: { primary: '#3b82f6', secondary: '#374151', accent: '#60a5fa' },
            purple: { primary: '#7c3aed', secondary: '#374151', accent: '#a78bfa' },
            red: { primary: '#dc2626', secondary: '#374151', accent: '#f87171' },
            orange: { primary: '#ea580c', secondary: '#374151', accent: '#fb923c' },
            gray: { primary: '#374151', secondary: '#6b7280', accent: '#9ca3af' },
            black: { primary: '#000000', secondary: '#374151', accent: '#6b7280' }
        };
        return themes[this.currentTheme] || themes.navy;
    }

    // UPDATED: Template Router
    generatePreviewHTML(colors) {
        switch (this.currentTemplate) {
            case 'modern':
                return this.generateModernTemplate(colors);
            case 'creative':
                return this.generateCreativeTemplate(colors);
            case 'classic':
                return this.generateClassicTemplate(colors);
            case 'executive':
            default:
                return this.generateExecutiveTemplate(colors);
        }
    }

    // ----------------------------------------------------------------------
    // Template 1: Executive (Full-width Header, Major Sections Below)
    // ----------------------------------------------------------------------
    generateExecutiveTemplate(colors) {
        const { name, headline, email, phone, website, location, picture } = this.resumeData.basics;
        
        let html = `
            <div class="resume-preview executive-template" style="font-family: ${this.currentFont}, sans-serif; color: #374151;">
                <style>
                    /* Executive Template Styles */
                    .resume-header { background: ${colors.primary}; color: white; padding: 2rem; margin: -2rem -2rem 2rem -2rem; }
                    .resume-name { font-size: 2rem; font-weight: bold; margin-bottom: 0.5rem; }
                    .resume-headline { font-size: 1.1rem; opacity: 0.9; margin-bottom: 1rem; }
                    .resume-contact { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; font-size: 0.9rem; }
                    .resume-contact span { display: flex; align-items: center; gap: 0.5rem; }
                    .resume-section { margin-bottom: 2rem; }
                    .resume-section-title { font-size: 1.2rem; font-weight: 600; color: ${colors.primary}; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid ${colors.accent}; }
                    .resume-experience-item, .resume-education-item { margin-bottom: 1.5rem; }
                    .resume-item-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem; }
                    .resume-item-title { font-weight: 600; color: ${colors.primary}; }
                    .resume-item-company { color: ${colors.secondary}; }
                    .resume-item-date { font-size: 0.9rem; color: #6b7280; }
                    .resume-skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
                    .resume-skill-item { display: flex; align-items: center; gap: 1rem; }
                    .skill-bar-preview { width: 100px; height: 6px; background: #e5e7eb; border-radius: 3px; overflow: hidden; }
                    .skill-progress-preview { height: 100%; background: ${colors.primary}; }
                    .resume-summary { line-height: 1.6; }
                </style>
        `;

        // Header
        html += `
            <div class="resume-header text-center">
                <div style="display: flex; flex-direction: column; align-items: center;">
                    ${picture ? `<img src="${picture}" alt="Profile" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 3px solid white; margin-bottom: 1rem;">` : ''}
                    <div style="flex: 1;">
                        <div class="resume-name">${name || 'Your Name'}</div>
                        <div class="resume-headline">${headline || 'Professional Headline'}</div>
                        <div class="resume-contact">
                            ${email ? `<span>📧 ${email}</span>` : ''}
                            ${phone ? `<span>📞 ${phone}</span>` : ''}
                            ${website ? `<span>🌐 ${website}</span>` : ''}
                            ${location ? `<span>📍 ${location}</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Content Sections
        html += this.generateContentSections(colors);

        html += `</div>`;
        return html;
    }

    // ----------------------------------------------------------------------
    // Template 2: Modern (Two-Column Layout: Skills/Education on Sidebar)
    // ----------------------------------------------------------------------
    generateModernTemplate(colors) {
        const { name, headline, email, phone, website, location, picture } = this.resumeData.basics;
        
        let html = `
            <div class="resume-preview modern-template" style="font-family: ${this.currentFont}, sans-serif; color: #374151;">
                <style>
                    /* Modern Template Styles */
                    .modern-header { text-align: left; padding-bottom: 1rem; margin-bottom: 1rem; border-bottom: 4px solid ${colors.accent}; }
                    .modern-name { font-size: 2.2rem; font-weight: 700; color: ${colors.primary}; }
                    .modern-headline { font-size: 1.1rem; color: ${colors.secondary}; margin-bottom: 1rem; }
                    .modern-contact { display: flex; flex-wrap: wrap; gap: 1rem; font-size: 0.9rem; }
                    .modern-contact span { display: flex; align-items: center; gap: 0.5rem; color: ${colors.secondary}; }
                    .resume-section-title { font-size: 1.1rem; font-weight: 700; color: ${colors.primary}; margin-bottom: 0.8rem; padding-bottom: 0.2rem; border-bottom: 1px solid #e5e7eb; }
                    .main-content { padding-right: 1.5rem; border-right: 1px solid #e5e7eb; }
                    .sidebar-section { margin-bottom: 2rem; background: #f9fafb; padding: 1rem; border-radius: 0.5rem; }
                    .skill-progress-preview { height: 100%; background: ${colors.accent}; }
                </style>
                
                <div class="modern-header">
                    <div class="modern-name">${name || 'Your Name'}</div>
                    <div class="modern-headline">${headline || 'Professional Headline'}</div>
                    <div class="modern-contact">
                        ${email ? `<span>📧 ${email}</span>` : ''}
                        ${phone ? `<span>📞 ${phone}</span>` : ''}
                        ${location ? `<span>📍 ${location}</span>` : ''}
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                    
                    <div class="main-content">
                        ${this.generateContentSection('Professional Summary', this.resumeData.summary, colors)}
                        ${this.generateExperienceSection(colors)}
                    </div>

                    <div class="sidebar">
                        ${this.generateSkillSection(colors)}
                        ${this.generateEducationSection(colors)}
                        ${website ? `<div class="sidebar-section"><div class="resume-section-title">Portfolio</div><div style="font-size: 0.9rem;">${website}</div></div>` : ''}
                    </div>
                </div>
            </div>
        `;
        return html;
    }

    // ----------------------------------------------------------------------
    // Template 3: Creative (Sidebar with Accent Color)
    // ----------------------------------------------------------------------
    generateCreativeTemplate(colors) {
        const { name, headline, email, phone, website, location, picture } = this.resumeData.basics;
        
        let html = `
            <div class="resume-preview creative-template" style="font-family: ${this.currentFont}, sans-serif; color: #374151;">
                <style>
                    /* Creative Template Styles */
                    .creative-sidebar { background: ${colors.primary}; color: white; padding: 2rem 1rem; }
                    .creative-main { padding: 2rem 1rem; }
                    .creative-name { font-size: 2rem; font-weight: 600; color: ${colors.primary}; margin-bottom: 0.2rem; }
                    .creative-headline { font-size: 1.1rem; color: ${colors.accent}; margin-bottom: 1rem; }
                    .resume-section-title { font-size: 1.2rem; font-weight: 700; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid ${colors.accent}; }
                    .sidebar-title { font-size: 1.2rem; font-weight: 700; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 2px solid white; }
                    .creative-contact-item { margin-bottom: 0.5rem; font-size: 0.9rem; }
                    .skill-progress-preview { height: 100%; background: white; }
                </style>
                
                <div style="display: grid; grid-template-columns: 1fr 2fr;">
                    
                    <div class="creative-sidebar">
                        ${picture ? `<img src="${picture}" alt="Profile" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 4px solid white; margin: 0 auto 1.5rem auto; display: block;">` : ''}
                        
                        <div class="sidebar-title">Contact</div>
                        <div style="margin-bottom: 1.5rem;">
                            ${email ? `<div class="creative-contact-item">📧 ${email}</div>` : ''}
                            ${phone ? `<div class="creative-contact-item">📞 ${phone}</div>` : ''}
                            ${location ? `<div class="creative-contact-item">📍 ${location}</div>` : ''}
                            ${website ? `<div class="creative-contact-item">🌐 ${website}</div>` : ''}
                        </div>

                        ${this.generateSkillSection({ primary: 'white', accent: 'white' }, 'sidebar-title')}
                        ${this.generateEducationSection(colors, 'sidebar-title')}
                    </div>

                    <div class="creative-main">
                        <div style="margin-bottom: 2rem;">
                            <div class="creative-name" style="color: ${colors.primary};">${name || 'Your Name'}</div>
                            <div class="creative-headline" style="color: ${colors.secondary};">${headline || 'Professional Headline'}</div>
                        </div>
                        
                        ${this.generateContentSection('Professional Summary', this.resumeData.summary, colors)}
                        ${this.generateExperienceSection(colors)}
                    </div>
                </div>
            </div>
        `;
        return html;
    }

    // ----------------------------------------------------------------------
    // Template 4: Classic (Minimalist, Serif Font Encouraged)
    // ----------------------------------------------------------------------
    generateClassicTemplate(colors) {
        const { name, headline, email, phone, website, location } = this.resumeData.basics;
        
        let html = `
            <div class="resume-preview classic-template" style="font-family: 'Crimson Pro', serif; color: #374151;">
                <style>
                    /* Classic Template Styles */
                    .classic-name { font-size: 2.2rem; font-weight: 600; text-align: center; color: #000; text-transform: uppercase; margin-bottom: 0.2rem; }
                    .classic-headline { font-size: 1.1rem; text-align: center; color: #374151; margin-bottom: 1rem; }
                    .classic-contact { display: flex; flex-wrap: wrap; justify-content: center; gap: 1.5rem; font-size: 0.9rem; margin-bottom: 2rem; }
                    .resume-section-title { font-size: 1.2rem; font-weight: 700; color: #000; margin-bottom: 0.5rem; padding-bottom: 0.1rem; border-bottom: 2px solid ${colors.secondary}; text-transform: uppercase; }
                    .classic-item-header { display: flex; justify-content: space-between; margin-bottom: 0.3rem; }
                    .classic-item-title { font-weight: 600; color: #000; }
                    .classic-item-company { font-style: italic; font-size: 0.95rem; }
                    .skill-progress-preview { display: none; } /* Hide bars for max ATS compatibility */
                </style>
                
                <div class="classic-header">
                    <div class="classic-name">${name || 'Your Name'}</div>
                    <div class="classic-headline">${headline || 'Professional Headline'}</div>
                    <div class="classic-contact">
                        ${email ? `<span>${email}</span>` : ''}
                        ${phone ? `<span>| ${phone}</span>` : ''}
                        ${location ? `<span>| ${location}</span>` : ''}
                        ${website ? `<span>| ${website}</span>` : ''}
                    </div>
                </div>
                
                ${this.generateContentSection('Professional Summary', this.resumeData.summary, colors, 'classic')}
                ${this.generateExperienceSection(colors, 'classic')}
                ${this.generateEducationSection(colors, 'classic')}
                ${this.generateSkillSection(colors)} 
            </div>
        `;
        return html;
    }
    
    // ----------------------------------------------------------------------
    // Common Content Generator Functions
    // ----------------------------------------------------------------------

    // Generic Section Wrapper
    generateContentSection(title, content, colors, style = 'default') {
        if (!content) return '';
        
        const titleClass = style === 'classic' ? 'resume-section-title' : 'resume-section-title';
        const contentClass = style === 'classic' ? 'resume-summary' : 'resume-summary';
        
        return `
            <div class="resume-section">
                <div class="${titleClass}" style="color: ${colors.primary}; border-color: ${colors.accent};">${title}</div>
                <div class="${contentClass}" style="line-height: 1.6;">${content}</div>
            </div>
        `;
    }

    // Experience Section
    generateExperienceSection(colors, style = 'default') {
        if (this.resumeData.experience.length === 0) return '';
        
        let html = `<div class="resume-section"><div class="resume-section-title" style="color: ${colors.primary}; border-color: ${colors.accent};">Work Experience</div>`;
        
        this.resumeData.experience.forEach(exp => {
            const itemHeaderClass = style === 'classic' ? 'classic-item-header' : 'resume-item-header';
            const itemTitleClass = style === 'classic' ? 'classic-item-title' : 'resume-item-title';
            const itemCompanyClass = style === 'classic' ? 'classic-item-company' : 'resume-item-company';
            
            html += `
                <div class="resume-experience-item">
                    <div class="${itemHeaderClass}">
                        <div>
                            <div class="${itemTitleClass}" style="color: ${colors.primary};">${exp.position || 'Position Title'}</div>
                            <div class="${itemCompanyClass}" style="color: ${colors.secondary};">${exp.company || 'Company Name'}</div>
                        </div>
                        <div class="resume-item-date">${exp.startDate || 'Start Date'} - ${exp.endDate || 'Present'}</div>
                    </div>
                    ${exp.description ? `<div style="line-height: 1.5; font-size: 0.9rem;">${exp.description}</div>` : ''}
                </div>
            `;
        });
        
        html += `</div>`;
        return html;
    }

    // Education Section
    generateEducationSection(colors, titleClass = 'resume-section-title') {
        if (this.resumeData.education.length === 0) return '';
        
        let html = `<div class="resume-section"><div class="${titleClass}" style="color: ${colors.primary}; border-color: ${colors.accent};">Education</div>`;
        
        this.resumeData.education.forEach(edu => {
            html += `
                <div class="resume-education-item">
                    <div class="resume-item-header">
                        <div>
                            <div class="resume-item-title" style="color: ${colors.primary};">${edu.degree || 'Degree'} in ${edu.field || 'Field of Study'}</div>
                            <div class="resume-item-company" style="color: ${colors.secondary};">${edu.institution || 'Institution Name'}</div>
                        </div>
                        <div class="resume-item-date">${edu.graduationDate || 'Graduation Date'}</div>
                    </div>
                    ${edu.gpa || edu.honors ? `<div style="font-size: 0.9rem; color: #6b7280;">` : ''}
                    ${edu.gpa ? `GPA: ${edu.gpa}` : ''}
                    ${edu.gpa && edu.honors ? ' • ' : ''}
                    ${edu.honors ? edu.honors : ''}
                    ${edu.gpa || edu.honors ? `</div>` : ''}
                </div>
            `;
        });
        
        html += `</div>`;
        return html;
    }

    // Skills Section
    generateSkillSection(colors, titleClass = 'resume-section-title') {
        if (this.resumeData.skills.length === 0) return '';
        
        let html = `
            <div class="resume-section">
                <div class="${titleClass}" style="color: ${colors.primary}; border-color: ${colors.accent};">Skills</div>
                <div class="resume-skills-grid">
        `;
        
        this.resumeData.skills.forEach(skill => {
            html += `
                <div class="resume-skill-item">
                    <span style="flex: 1; font-size: 0.9rem;">${skill.name || 'Skill Name'}</span>
                    <div class="skill-bar-preview">
                        <div class="skill-progress-preview" style="width: ${skill.level}%; background: ${colors.primary};"></div>
                    </div>
                </div>
            `;
        });
        
        html += `</div></div>`;
        return html;
    }

    // ----------------------------------------------------------------------
    // Export and Utility (Rest of the class methods are unchanged but included for completeness)
    // ----------------------------------------------------------------------


    showAIModal() {
        document.getElementById('aiModal').classList.remove('hidden');
        anime({ targets: '#aiModal .bg-white', scale: [0.8, 1], opacity: [0, 1], duration: 300, easing: 'easeOutQuart' });
    }

    hideAIModal() {
        anime({ targets: '#aiModal .bg-white', scale: [1, 0.8], opacity: [1, 0], duration: 300, easing: 'easeOutQuart', complete: () => { document.getElementById('aiModal').classList.add('hidden'); } });
    }

    async generateAISummary() {
        const generateBtn = document.getElementById('generateSummary');
        generateBtn.textContent = 'Generating...';
        generateBtn.disabled = true;
        
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            const summaries = [
                "Results-driven professional with 5+ years of experience in project management and team leadership. Proven track record of delivering complex initiatives on time and under budget while fostering collaborative team environments.",
                "Dynamic and innovative professional with expertise in strategic planning, process optimization, and cross-functional collaboration. Skilled at identifying opportunities for growth and implementing solutions that drive business success.",
                "Accomplished specialist with deep expertise in data analysis, market research, and strategic decision-making. Committed to leveraging analytical skills and business acumen to drive organizational excellence."
            ];
            
            const randomSummary = summaries[Math.floor(Math.random() * summaries.length)];
            document.getElementById('summaryEditor').innerHTML = randomSummary;
            this.updateSummary();
            this.hideAIModal();
            this.showNotification('AI summary generated successfully!', 'success');
            
        } catch (error) {
            this.showNotification('Failed to generate summary. Please try again.', 'error');
        } finally {
            generateBtn.textContent = 'Generate Summary';
            generateBtn.disabled = false;
        }
    }

    showExportModal() {
        document.getElementById('exportModal').classList.remove('hidden');
        anime({ targets: '#exportModal .bg-white', scale: [0.8, 1], opacity: [0, 1], duration: 300, easing: 'easeOutQuart' });
    }

    hideExportModal() {
        anime({ targets: '#exportModal .bg-white', scale: [1, 0.8], opacity: [1, 0], duration: 300, easing: 'easeOutQuart', complete: () => { document.getElementById('exportModal').classList.add('hidden'); } });
    }

    confirmExport() {
        const filename = document.getElementById('exportFilename').value || 'my-resume';
        const format = document.querySelector('input[name="exportFormat"]:checked').value;
        this.exportResume(format, filename);
        this.hideExportModal();
    }
    
    exportResume(format, filename = 'my-resume') {
        this.showNotification(`Preparing to export as ${format.toUpperCase()}...`, 'info');

        if (format === 'pdf') {
            this.generatePDFContent(filename);
            return;
        }

        setTimeout(() => {
            try {
                const content = this.generateExportContent(format);
                const blob = new Blob([content], { type: this.getContentType(format) });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}.${format}`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                this.showNotification(`Resume exported successfully as ${filename}.${format}!`, 'success');
            } catch (e) {
                this.showNotification(`Export failed for ${format.toUpperCase()}.`, 'error');
                console.error("Export error:", e);
            }
        }, 500);
    }

    generatePDFContent(filename) {
        const previewElement = document.getElementById('resumePreview');
        
        if (typeof html2canvas === 'undefined' || typeof window.jspdf === 'undefined') {
            this.showNotification('PDF libraries not loaded. Please ensure internet access.', 'error');
            return; 
        }

        html2canvas(previewElement, { scale: 2, logging: false, useCORS: true }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${filename}.pdf`);
            this.showNotification(`Resume exported successfully as ${filename}.pdf!`, 'success');

        }).catch(error => {
            console.error("PDF generation failed:", error);
            this.showNotification('PDF generation failed. Check console for details.', 'error');
        });
    }
    
    generateExportContent(format) {
        switch (format) {
            case 'pdf': return 'PDF generation handled by jsPDF library.';
            case 'docx': return this.generateDOCXContent();
            case 'txt': return this.generateTXTContent();
            default: return this.generateTXTContent();
        }
    }

    generateTXTContent() {
        const { name, headline, email, phone, website, location } = this.resumeData.basics;
        let content = `${name || 'Your Name'}\n${headline || 'Professional Headline'}\n\n`;
        if (email) content += `Email: ${email}\n`;
        if (phone) content += `Phone: ${phone}\n`;
        if (website) content += `Website: ${website}\n`;
        if (location) content += `Location: ${location}\n`;
        content += '\n';
        if (this.resumeData.summary) { content += 'PROFESSIONAL SUMMARY\n'; content += `${this.stripHTML(this.resumeData.summary)}\n\n`; }
        if (this.resumeData.experience.length > 0) {
            content += 'WORK EXPERIENCE\n';
            this.resumeData.experience.forEach(exp => {
                content += `${exp.position || 'Position'} at ${exp.company || 'Company'}\n`;
                content += `${exp.startDate || 'Start Date'} - ${exp.endDate || 'Present'}\n`;
                if (exp.description) content += `${this.stripHTML(exp.description)}\n`;
                content += '\n';
            });
        }
        if (this.resumeData.education.length > 0) {
            content += 'EDUCATION\n';
            this.resumeData.education.forEach(edu => {
                content += `${edu.degree || 'Degree'} in ${edu.field || 'Field of Study'}\n`;
                content += `${edu.institution || 'Institution'}\n`;
                content += `${edu.graduationDate || 'Graduation Date'}\n`;
                if (edu.gpa) content += `GPA: ${edu.gpa}\n`;
                if (edu.honors) content += `Honors: ${edu.honors}\n`;
                content += '\n';
            });
        }
        if (this.resumeData.skills.length > 0) {
            content += 'SKILLS\n';
            this.resumeData.skills.forEach(skill => {
                content += `${skill.name || 'Skill'} - ${skill.level}%\n`;
            });
            content += '\n';
        }
        return content;
    }

    generateDOCXContent() {
        this.showNotification('DOCX export requires specialized libraries and is currently placeholder.', 'warning');
        return this.generateTXTContent(); 
    }

    getContentType(format) {
        const types = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', txt: 'text/plain' };
        return types[format] || 'text/plain';
    }

    stripHTML(html) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        return doc.body.textContent || '';
    }

    importFromLinkedIn() { const url = prompt('Enter your LinkedIn profile URL:'); if (url) { this.showNotification('LinkedIn import feature coming soon!', 'info'); } }

    importFromJSON() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const data = JSON.parse(e.target.result);
                        this.loadResumeData(data.resumeData);
                        this.currentTemplate = data.currentTemplate || 'executive';
                        this.currentTheme = data.currentTheme || 'navy';
                        this.currentFont = data.currentFont || 'Inter';
                        this.showNotification('Resume data imported successfully!', 'success');
                        this.updateDesignPanel();
                    } catch (error) { this.showNotification('Invalid JSON file. Please check the format.', 'error'); }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    updateDesignPanel() {
        document.getElementById('fontSelector').value = this.currentFont;
        
        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('border-blue-500', 'border-gray-200');
            card.classList.add(card.dataset.template === this.currentTemplate ? 'border-blue-500' : 'border-gray-200');
        });

        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.classList.remove('active');
            if (swatch.dataset.theme === this.currentTheme) {
                swatch.classList.add('active');
            }
        });
    }

    loadResumeData(data) {
        this.resumeData = { ...this.resumeData, ...data };
        this.populateForm();
        this.renderExperienceEntries();
        this.renderSkillEntries();
        this.renderEducationEntries();
        this.updatePreview();
        this.scheduleAutoSave();
    }

    populateForm() {
        const { basics, summary } = this.resumeData;
        document.getElementById('fullName').value = basics.name || '';
        document.getElementById('headline').value = basics.headline || '';
        document.getElementById('email').value = basics.email || '';
        document.getElementById('phone').value = basics.phone || '';
        document.getElementById('website').value = basics.website || '';
        document.getElementById('location').value = basics.location || '';
        if (summary) { document.getElementById('summaryEditor').innerHTML = summary; }
        if (basics.picture) { this.updateProfileUpload(); }
    }

    showAIAssistant() { this.showNotification('AI Assistant feature coming soon!', 'info'); }

    toggleDarkMode() {
        const isDark = document.body.classList.toggle('dark');
        localStorage.setItem('darkMode', isDark);
        this.showNotification(`Dark mode turned ${isDark ? 'ON' : 'OFF'}.`, 'info');
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg text-white ${ type === 'success' ? 'bg-green-600' : type === 'error' ? 'bg-red-600' : type === 'warning' ? 'bg-yellow-600' : 'bg-blue-600' }`;
        notification.textContent = message;
        document.body.appendChild(notification);
        anime({ targets: notification, translateX: [300, 0], opacity: [0, 1], duration: 300, easing: 'easeOutQuart' });
        setTimeout(() => { anime({ targets: notification, translateX: [0, 300], opacity: [1, 0], duration: 300, easing: 'easeOutQuart', complete: () => { document.body.removeChild(notification); } }); }, 3000);
    }

    setupAutoSave() { setInterval(() => { this.saveData(); }, 30000); }

    scheduleAutoSave() {
        if (this.autoSaveTimer) { clearTimeout(this.autoSaveTimer); }
        this.autoSaveTimer = setTimeout(() => { this.saveData(); }, 2000);
    }

    saveData() {
        const data = { resumeData: this.resumeData, currentTemplate: this.currentTemplate, currentTheme: this.currentTheme, currentFont: this.currentFont, timestamp: new Date().toISOString() };
        localStorage.setItem('resumeBuilderData', JSON.stringify(data));
        this.showNotification('Data autosaved!', 'info');
    }

    loadSavedData() {
        const saved = localStorage.getItem('resumeBuilderData');
        const isDark = localStorage.getItem('darkMode') === 'true'; 
        
        if (isDark) { document.body.classList.add('dark'); }

        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (data.resumeData) {
                    this.resumeData = data.resumeData;
                    this.currentTemplate = data.currentTemplate || 'executive';
                    this.currentTheme = data.currentTheme || 'navy';
                    this.currentFont = data.currentFont || 'Inter';
                    
                    this.populateForm();
                    this.updateDesignPanel(); 
                    this.renderExperienceEntries();
                    this.renderSkillEntries();
                    this.renderEducationEntries();
                }
            } catch (error) { console.error('Error loading saved data:', error); }
        }
    }

    initializeDefaultSections() {
        if (this.resumeData.experience.length === 0) { this.addExperienceEntry(); }
        if (this.resumeData.skills.length === 0) { this.addSkillEntry(); }
        if (this.resumeData.education.length === 0) { this.addEducationEntry(); }
    }
}

let resumeBuilder;
document.addEventListener('DOMContentLoaded', () => { resumeBuilder = new ResumeBuilder(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && resumeBuilder) { resumeBuilder.saveData(); } });
window.addEventListener('beforeunload', () => { if (resumeBuilder) { resumeBuilder.saveData(); } });