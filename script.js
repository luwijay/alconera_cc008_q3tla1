document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const passwordError = document.getElementById('passwordError');
    // Masking function for contact numbers
    function formatContactNumber(value) {
        // Remove non-digits
        value = value.replace(/\D/g, '');
        // Format as ****-***-****
        let formatted = value;
        if (value.length > 4) {
            formatted = value.slice(0, 4) + '-' + value.slice(4);
        }
        if (value.length > 7) {
            formatted = value.slice(0, 4) + '-' + value.slice(4, 7) + '-' + value.slice(7, 11);
        }
        return formatted;
    }
    // Apply masking on input
    const contactNumberInput = document.getElementById('contactNumber');
    const emergencyContactNumberInput = document.getElementById('emergencyContactNumber');
    if (contactNumberInput) {
        contactNumberInput.addEventListener('input', function(e) {
            const formatted = formatContactNumber(e.target.value);
            e.target.value = formatted;
        });
    }
    if (emergencyContactNumberInput) {
        emergencyContactNumberInput.addEventListener('input', function(e) {
            const formatted = formatContactNumber(e.target.value);
            e.target.value = formatted;
        });
    }
    // Password validation function
    function isValidPassword(password) {
        return /[A-Z]/.test(password) && /\d/.test(password);
    }
    if (form) {
        form.addEventListener('submit', function(e) {
            const password = form.querySelector('[name="password"]').value;
            const confirmPassword = form.querySelector('[name="confirmPassword"]').value;
            if (password !== confirmPassword) {
                passwordError.textContent = 'Passwords do not match.';
                passwordError.style.display = 'block';
                e.preventDefault();
                return;
            }
            if (!isValidPassword(password)) {
                passwordError.textContent = 'Password must contain at least one uppercase letter and one number.';
                passwordError.style.display = 'block';
                e.preventDefault();
                return;
            }
            passwordError.textContent = '';
            passwordError.style.display = 'none';
            e.preventDefault();
            // Show confirmation modal
            showConfirmation(function(confirmed) {
                if (confirmed) {
                    const formData = new FormData(form);
                    const outputData = {};
                    // Collect all fields except password fields
                    for (let [key, value] of formData.entries()) {
                        if (key !== 'password' && key !== 'confirmPassword') {
                            outputData[key] = value;
                        }
                    }
                    // Handle photo as base64
                    const photoFile = formData.get('photo');
                    if (photoFile && photoFile.size > 0) {
                        const reader = new FileReader();
                        reader.onload = function(event) {
                            outputData.photo = event.target.result;
                            localStorage.setItem('formOutput', JSON.stringify(outputData));
                            window.location.href = 'output.html';
                        };
                        reader.readAsDataURL(photoFile);
                    } else {
                        localStorage.setItem('formOutput', JSON.stringify(outputData));
                        window.location.href = 'output.html';
                    }
                }
            });
        });
        // Optional: live validation as user types
        form.querySelector('[name="confirmPassword"]').addEventListener('input', function() {
            const password = form.querySelector('[name="password"]').value;
            const confirmPassword = form.querySelector('[name="confirmPassword"]').value;
            if (password !== confirmPassword) {
                passwordError.textContent = 'Passwords do not match.';
                passwordError.style.display = 'block';
            } else if (!isValidPassword(password)) {
                passwordError.textContent = 'Password must contain at least one uppercase letter and one number.';
                passwordError.style.display = 'block';
            } else {
                passwordError.textContent = '';
                passwordError.style.display = 'none';
            }
        });
        form.querySelector('[name="password"]').addEventListener('input', function() {
            const password = form.querySelector('[name="password"]').value;
            if (!isValidPassword(password)) {
                passwordError.textContent = 'Password must contain at least one uppercase letter and one number.';
                passwordError.style.display = 'block';
            } else {
                passwordError.textContent = '';
                passwordError.style.display = 'none';
            }
        });
    }
    // Confirmation modal
    function showConfirmation(callback) {
        let modal = document.getElementById('confirmModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'confirmModal';
            modal.innerHTML = `
                <div class="modal-bg"></div>
                <div class="modal-content">
                    <p>Do you confirm the information provided?</p>
                    <div class="modal-actions">
                        <button id="modalYes" type="button">Yes</button>
                        <button id="modalNo" type="button">No</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            document.getElementById('modalYes').onclick = function() {
                modal.remove();
                callback(true);
            };
            document.getElementById('modalNo').onclick = function() {
                modal.remove();
                callback(false);
            };
        }
    }
});
