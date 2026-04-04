(function() {
    window.AdminForgotPassword = {
        bindForgotPasswordTrigger: function(options) {
            const trigger = options.trigger;
            const onOpen = options.onOpen;
            if (!trigger) return false;
            
            trigger.onclick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                if (typeof onOpen === 'function') onOpen();
            };
            return true;
        },
        createSubmitHandler: function(options) {
            return async function(event) {
                event.preventDefault();
                const { form, button, emailInput, getEndpoints, loginRequest, pushAuthTelemetry, showToast, closeModal, refreshIcons } = options;
                
                const email = String(emailInput && emailInput.value ? emailInput.value : '').trim();
                if (!email) {
                    showToast('Email wajib diisi.', 'error');
                    return;
                }

                const oriText = button.innerHTML;
                button.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Mengirim...';
                button.disabled = true;
                if (typeof refreshIcons === 'function') refreshIcons();

                try {
                    const payload = { action: 'forgot_password', email };
                    const endpoints = typeof getEndpoints === 'function' ? getEndpoints() : [];
                    
                    let r = null;
                    let lastErr = null;
                    for (const endpoint of endpoints) {
                        try {
                            const out = await loginRequest(endpoint, payload);
                            r = out.data;
                            pushAuthTelemetry({
                                stage: 'forgot_password_attempt',
                                outcome: 'success-response',
                                ...out.telemetry
                            });
                            break;
                        } catch (err) {
                            lastErr = err;
                            pushAuthTelemetry({
                                stage: 'forgot_password_attempt',
                                outcome: 'error-response',
                                endpoint,
                                message: String(err && err.message ? err.message : err)
                            });
                        }
                    }

                    if (!r) throw (lastErr || new Error('Gagal terhubung ke server.'));

                    if (r.status === 'success') {
                        showToast(String(r.message || 'Password telah dikirim ke email anda.'), 'success');
                        form.reset();
                        if (typeof closeModal === 'function') closeModal();
                    } else {
                        showToast(String(r.message || 'Email tidak ditemukan.'), 'error');
                    }
                } catch (err) {
                    showToast(String((err && err.message) ? err.message : 'Error Koneksi!'), 'error');
                } finally {
                    button.innerHTML = oriText;
                    button.disabled = false;
                    if (typeof refreshIcons === 'function') refreshIcons();
                }
            };
        }
    };
})();
