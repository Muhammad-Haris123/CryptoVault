// Password Generator Class
class PasswordGenerator {
    constructor() {
        this.characterSets = {
            uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            lowercase: 'abcdefghijklmnopqrstuvwxyz',
            numbers: '0123456789',
            symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
            similar: '0O1lI',
            ambiguous: '{}[]()/\\~,;.<>'
        };
        
        this.passwordHistory = JSON.parse(localStorage.getItem('passwordHistory')) || [];
        this.settings = JSON.parse(localStorage.getItem('generatorSettings')) || this.getDefaultSettings();
        
        this.initializeElements();
        this.bindEvents();
        this.loadSettings();
        this.updatePasswordStrength();
        this.renderHistory();
    }

    getDefaultSettings() {
        return {
            length: 12,
            includeUppercase: true,
            includeLowercase: true,
            includeNumbers: true,
            includeSymbols: true,
            excludeSimilar: false,
            excludeAmbiguous: false,
            requireAllTypes: false,
            avoidRepeating: false,
            customChars: '',
            excludeChars: ''
        };
    }

    initializeElements() {
        // Password display
        this.passwordInput = document.getElementById('generatedPassword');
        this.copyBtn = document.getElementById('copyBtn');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.strengthFill = document.getElementById('strengthFill');
        this.strengthText = document.getElementById('strengthText');

        // Length control
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthValue = document.getElementById('lengthValue');

        // Character set checkboxes
        this.includeUppercase = document.getElementById('includeUppercase');
        this.includeLowercase = document.getElementById('includeLowercase');
        this.includeNumbers = document.getElementById('includeNumbers');
        this.includeSymbols = document.getElementById('includeSymbols');

        // Advanced options
        this.excludeSimilar = document.getElementById('excludeSimilar');
        this.excludeAmbiguous = document.getElementById('excludeAmbiguous');
        this.requireAllTypes = document.getElementById('requireAllTypes');
        this.avoidRepeating = document.getElementById('avoidRepeating');

        // Custom character inputs
        this.customChars = document.getElementById('customChars');
        this.excludeChars = document.getElementById('excludeChars');

        // Action buttons
        this.generateBtn = document.getElementById('generateBtn');
        this.savePresetBtn = document.getElementById('savePresetBtn');
        this.loadPresetBtn = document.getElementById('loadPresetBtn');
        this.exportSettingsBtn = document.getElementById('exportSettingsBtn');
        this.importSettingsBtn = document.getElementById('importSettingsBtn');

        // History
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');

        // Presets
        this.presetBtns = document.querySelectorAll('.preset-btn');

        // Toast
        this.toast = document.getElementById('toast');
    }

    bindEvents() {
        // Length slider
        this.lengthSlider.addEventListener('input', (e) => {
            this.lengthValue.textContent = e.target.value;
            this.updatePasswordStrength();
        });

        // Character set checkboxes
        [this.includeUppercase, this.includeLowercase, this.includeNumbers, this.includeSymbols].forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updatePasswordStrength());
        });

        // Advanced options
        [this.excludeSimilar, this.excludeAmbiguous, this.requireAllTypes, this.avoidRepeating].forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updatePasswordStrength());
        });

        // Custom character inputs
        [this.customChars, this.excludeChars].forEach(input => {
            input.addEventListener('input', () => this.updatePasswordStrength());
        });

        // Action buttons
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        this.refreshBtn.addEventListener('click', () => this.generatePassword());
        this.savePresetBtn.addEventListener('click', () => this.savePreset());
        this.loadPresetBtn.addEventListener('click', () => this.loadPreset());
        this.exportSettingsBtn.addEventListener('click', () => this.exportSettings());
        this.importSettingsBtn.addEventListener('click', () => this.importSettings());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Preset buttons
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.applyPreset(e.target.dataset.preset));
        });

        // Auto-generate on settings change
        [this.lengthSlider, this.includeUppercase, this.includeLowercase, 
         this.includeNumbers, this.includeSymbols].forEach(element => {
            element.addEventListener('change', () => this.generatePassword());
        });
    }

    generatePassword() {
        try {
            this.generateBtn.innerHTML = '<div class="spinner"></div> Generating...';
            this.generateBtn.disabled = true;

            const settings = this.getCurrentSettings();
            const password = this.createPassword(settings);
            
            this.passwordInput.value = password;
            this.addToHistory(password);
            this.updatePasswordStrength();
            this.showToast('Password generated successfully!', 'success');

            // Add generation animation
            this.passwordInput.classList.add('generating');
            setTimeout(() => {
                this.passwordInput.classList.remove('generating');
            }, 500);

        } catch (error) {
            this.showToast(`Error: ${error.message}`, 'error');
        } finally {
            this.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Password';
            this.generateBtn.disabled = false;
        }
    }

    createPassword(settings) {
        let charset = '';
        const selectedTypes = [];

        // Build character set based on selected options
        if (settings.includeUppercase) {
            charset += this.characterSets.uppercase;
            selectedTypes.push('uppercase');
        }
        if (settings.includeLowercase) {
            charset += this.characterSets.lowercase;
            selectedTypes.push('lowercase');
        }
        if (settings.includeNumbers) {
            charset += this.characterSets.numbers;
            selectedTypes.push('numbers');
        }
        if (settings.includeSymbols) {
            charset += this.characterSets.symbols;
            selectedTypes.push('symbols');
        }

        // Add custom characters
        if (settings.customChars) {
            charset += settings.customChars;
        }

        // Remove excluded characters
        if (settings.excludeSimilar) {
            charset = this.removeCharacters(charset, this.characterSets.similar);
        }
        if (settings.excludeAmbiguous) {
            charset = this.removeCharacters(charset, this.characterSets.ambiguous);
        }
        if (settings.excludeChars) {
            charset = this.removeCharacters(charset, settings.excludeChars);
        }

        if (charset.length === 0) {
            throw new Error('No character types selected. Please select at least one character type.');
        }

        let password = '';
        const usedChars = new Set();

        // Generate password
        for (let i = 0; i < settings.length; i++) {
            let char;
            let attempts = 0;
            const maxAttempts = 100;

            do {
                char = charset[Math.floor(Math.random() * charset.length)];
                attempts++;
            } while (settings.avoidRepeating && usedChars.has(char) && attempts < maxAttempts);

            password += char;
            if (settings.avoidRepeating) {
                usedChars.add(char);
            }
        }

        // Ensure all selected types are represented if required
        if (settings.requireAllTypes && selectedTypes.length > 1) {
            password = this.ensureAllTypes(password, selectedTypes, charset);
        }

        return password;
    }

    removeCharacters(charset, charsToRemove) {
        return charset.split('').filter(char => !charsToRemove.includes(char)).join('');
    }

    ensureAllTypes(password, selectedTypes, charset) {
        const typeChars = {
            uppercase: this.characterSets.uppercase,
            lowercase: this.characterSets.lowercase,
            numbers: this.characterSets.numbers,
            symbols: this.characterSets.symbols
        };

        for (const type of selectedTypes) {
            const typeSet = typeChars[type];
            if (typeSet && !this.hasCharacterFromSet(password, typeSet)) {
                // Replace a random character with one from the required type
                const randomIndex = Math.floor(Math.random() * password.length);
                const randomChar = typeSet[Math.floor(Math.random() * typeSet.length)];
                password = password.substring(0, randomIndex) + randomChar + password.substring(randomIndex + 1);
            }
        }

        return password;
    }

    hasCharacterFromSet(password, charSet) {
        return password.split('').some(char => charSet.includes(char));
    }

    getCurrentSettings() {
        return {
            length: parseInt(this.lengthSlider.value),
            includeUppercase: this.includeUppercase.checked,
            includeLowercase: this.includeLowercase.checked,
            includeNumbers: this.includeNumbers.checked,
            includeSymbols: this.includeSymbols.checked,
            excludeSimilar: this.excludeSimilar.checked,
            excludeAmbiguous: this.excludeAmbiguous.checked,
            requireAllTypes: this.requireAllTypes.checked,
            avoidRepeating: this.avoidRepeating.checked,
            customChars: this.customChars.value,
            excludeChars: this.excludeChars.value
        };
    }

    updatePasswordStrength() {
        const password = this.passwordInput.value;
        if (!password) {
            this.strengthFill.className = 'strength-fill';
            this.strengthText.textContent = 'Password Strength';
            return;
        }

        const strength = this.calculatePasswordStrength(password);
        this.strengthFill.className = `strength-fill ${strength.level}`;
        this.strengthText.textContent = strength.text;
    }

    calculatePasswordStrength(password) {
        let score = 0;
        const length = password.length;

        // Length scoring
        if (length >= 8) score += 1;
        if (length >= 12) score += 1;
        if (length >= 16) score += 1;
        if (length >= 20) score += 1;

        // Character variety scoring
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[0-9]/.test(password)) score += 1;
        if (/[^A-Za-z0-9]/.test(password)) score += 1;

        // Complexity scoring
        const uniqueChars = new Set(password).size;
        if (uniqueChars / length > 0.7) score += 1;
        if (uniqueChars / length > 0.9) score += 1;

        // Determine strength level
        if (score < 3) return { level: 'weak', text: 'Weak' };
        if (score < 5) return { level: 'fair', text: 'Fair' };
        if (score < 7) return { level: 'good', text: 'Good' };
        return { level: 'strong', text: 'Strong' };
    }

    copyPassword() {
        const password = this.passwordInput.value;
        if (!password) {
            this.showToast('No password to copy', 'warning');
            return;
        }

        navigator.clipboard.writeText(password).then(() => {
            this.showToast('Password copied to clipboard!', 'success');
            this.copyBtn.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => {
                this.copyBtn.innerHTML = '<i class="fas fa-copy"></i>';
            }, 2000);
        }).catch(() => {
            // Fallback for older browsers
            this.passwordInput.select();
            document.execCommand('copy');
            this.showToast('Password copied to clipboard!', 'success');
        });
    }

    addToHistory(password) {
        const historyItem = {
            password: password,
            timestamp: new Date().toISOString(),
            settings: this.getCurrentSettings()
        };

        this.passwordHistory.unshift(historyItem);
        
        // Keep only last 50 passwords
        if (this.passwordHistory.length > 50) {
            this.passwordHistory = this.passwordHistory.slice(0, 50);
        }

        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        if (this.passwordHistory.length === 0) {
            this.historyList.innerHTML = '<p class="no-history">No passwords generated yet</p>';
            return;
        }

        this.historyList.innerHTML = this.passwordHistory.map((item, index) => `
            <div class="history-item">
                <span class="password-text">${item.password}</span>
                <div class="history-actions">
                    <button class="copy-history-btn" onclick="generator.copyFromHistory(${index})">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="remove-history-btn" onclick="generator.removeFromHistory(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    copyFromHistory(index) {
        const password = this.passwordHistory[index].password;
        navigator.clipboard.writeText(password).then(() => {
            this.showToast('Password copied to clipboard!', 'success');
        });
    }

    removeFromHistory(index) {
        this.passwordHistory.splice(index, 1);
        this.saveHistory();
        this.renderHistory();
        this.showToast('Password removed from history', 'success');
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all password history?')) {
            this.passwordHistory = [];
            this.saveHistory();
            this.renderHistory();
            this.showToast('History cleared', 'success');
        }
    }

    applyPreset(presetName) {
        const presets = {
            basic: {
                length: 8,
                includeUppercase: true,
                includeLowercase: true,
                includeNumbers: true,
                includeSymbols: false,
                excludeSimilar: false,
                excludeAmbiguous: false,
                requireAllTypes: false,
                avoidRepeating: false
            },
            strong: {
                length: 16,
                includeUppercase: true,
                includeLowercase: true,
                includeNumbers: true,
                includeSymbols: true,
                excludeSimilar: false,
                excludeAmbiguous: false,
                requireAllTypes: true,
                avoidRepeating: false
            },
            maximum: {
                length: 32,
                includeUppercase: true,
                includeLowercase: true,
                includeNumbers: true,
                includeSymbols: true,
                excludeSimilar: false,
                excludeAmbiguous: false,
                requireAllTypes: true,
                avoidRepeating: true
            },
            memorable: {
                length: 12,
                includeUppercase: true,
                includeLowercase: true,
                includeNumbers: true,
                includeSymbols: true,
                excludeSimilar: true,
                excludeAmbiguous: true,
                requireAllTypes: false,
                avoidRepeating: false
            },
            pin: {
                length: 6,
                includeUppercase: false,
                includeLowercase: false,
                includeNumbers: true,
                includeSymbols: false,
                excludeSimilar: false,
                excludeAmbiguous: false,
                requireAllTypes: false,
                avoidRepeating: false
            }
        };

        const preset = presets[presetName];
        if (preset) {
            this.loadSettings(preset);
            this.generatePassword();
            this.showToast(`Applied ${presetName} preset`, 'success');
        }
    }

    savePreset() {
        const presetName = prompt('Enter a name for this preset:');
        if (presetName) {
            const settings = this.getCurrentSettings();
            const presets = JSON.parse(localStorage.getItem('savedPresets')) || {};
            presets[presetName] = settings;
            localStorage.setItem('savedPresets', JSON.stringify(presets));
            this.showToast(`Preset "${presetName}" saved`, 'success');
        }
    }

    loadPreset() {
        const presets = JSON.parse(localStorage.getItem('savedPresets')) || {};
        const presetNames = Object.keys(presets);
        
        if (presetNames.length === 0) {
            this.showToast('No saved presets found', 'warning');
            return;
        }

        const presetName = prompt(`Enter preset name to load:\n\nAvailable presets: ${presetNames.join(', ')}`);
        if (presetName && presets[presetName]) {
            this.loadSettings(presets[presetName]);
            this.generatePassword();
            this.showToast(`Loaded preset "${presetName}"`, 'success');
        } else if (presetName) {
            this.showToast('Preset not found', 'error');
        }
    }

    exportSettings() {
        const settings = this.getCurrentSettings();
        const dataStr = JSON.stringify(settings, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'password-generator-settings.json';
        link.click();
        
        this.showToast('Settings exported', 'success');
    }

    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const settings = JSON.parse(e.target.result);
                        this.loadSettings(settings);
                        this.generatePassword();
                        this.showToast('Settings imported successfully', 'success');
                    } catch (error) {
                        this.showToast('Invalid settings file', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    loadSettings(settings = this.settings) {
        this.lengthSlider.value = settings.length;
        this.lengthValue.textContent = settings.length;
        this.includeUppercase.checked = settings.includeUppercase;
        this.includeLowercase.checked = settings.includeLowercase;
        this.includeNumbers.checked = settings.includeNumbers;
        this.includeSymbols.checked = settings.includeSymbols;
        this.excludeSimilar.checked = settings.excludeSimilar;
        this.excludeAmbiguous.checked = settings.excludeAmbiguous;
        this.requireAllTypes.checked = settings.requireAllTypes;
        this.avoidRepeating.checked = settings.avoidRepeating;
        this.customChars.value = settings.customChars || '';
        this.excludeChars.value = settings.excludeChars || '';
    }

    saveSettings() {
        this.settings = this.getCurrentSettings();
        localStorage.setItem('generatorSettings', JSON.stringify(this.settings));
    }

    saveHistory() {
        localStorage.setItem('passwordHistory', JSON.stringify(this.passwordHistory));
    }

    showToast(message, type = 'success') {
        this.toast.textContent = message;
        this.toast.className = `toast ${type}`;
        this.toast.classList.add('show');

        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the password generator when the page loads
let generator;
document.addEventListener('DOMContentLoaded', () => {
    generator = new PasswordGenerator();
    
    // Auto-save settings on change
    setInterval(() => {
        generator.saveSettings();
    }, 5000);
    
    // Generate initial password
    generator.generatePassword();
});

