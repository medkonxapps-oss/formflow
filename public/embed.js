(function () {
  // Auto-detect the host FormFlow is served from, from this very script's own src.
  // This lets both the <formflow> element and window.FormFlow.init() work without
  // the embedder needing to hardcode a host, while still allowing an explicit override.
  function detectHost() {
    try {
      var current = document.currentScript;
      if (current && current.src) {
        return new URL(current.src).origin;
      }
      var scripts = document.getElementsByTagName('script');
      for (var i = scripts.length - 1; i >= 0; i--) {
        if (scripts[i].src && scripts[i].src.indexOf('/embed.js') !== -1) {
          return new URL(scripts[i].src).origin;
        }
      }
    } catch (e) {}
    return 'https://formflow.app';
  }

  var DETECTED_HOST = detectHost();

  class FormFlowElement extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
    }

    async connectedCallback() {
      const formId = this.getAttribute('form');
      if (!formId) {
        this.shadowRoot.innerHTML = `<div style="color:red;font-family:sans-serif;">FormFlow: Missing 'form' attribute.</div>`;
        return;
      }

      const host = this.getAttribute('host') || DETECTED_HOST;
      const variant = this.getAttribute('variant');

      this.shadowRoot.innerHTML = `<div style="font-family:sans-serif;color:#666;padding:8px 0;">Loading form...</div>`;

      try {
        const response = await fetch(`${host}/api/embed/form/${formId}${variant ? '?variant=' + variant : ''}`);
        if (!response.ok) throw new Error('Failed to load form config');
        const config = await response.json();
        
        // Track View Event and Extract UTM Params
        let utm_source = null, utm_medium = null, utm_campaign = null;
        try {
          const urlParams = new URLSearchParams(window.location.search);
          utm_source = urlParams.get('utm_source');
          utm_medium = urlParams.get('utm_medium');
          utm_campaign = urlParams.get('utm_campaign');
          
          this.startedAt = Date.now();
          this.utmData = { utm_source, utm_medium, utm_campaign };
          
          fetch(`${host}/api/v1/analytics/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ formId, event: 'view', variant, utm_source, utm_medium, utm_campaign })
          }).catch(e => console.error(e));
        } catch (err) {}

        this.renderForm(config, host);
      } catch (err) {
        this.shadowRoot.innerHTML = `<div style="color:#C13A3A;font-family:sans-serif;padding:8px 0;">FormFlow: This form couldn't be loaded. It may be unpublished or deleted.</div>`;
      }
    }

    renderForm(config, host) {
      const { fields, settings } = config;
      const fontFamily = settings.theme?.fontFamily || 'Inter';

      let fontImport = '';
      const genericFonts = ['System', 'Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS', 'Trebuchet MS', 'Arial Black', 'Impact'];
      
      // Load from Google Fonts if it's not a generic font and not a font stack (comma-separated)
      if (!genericFonts.includes(fontFamily) && !fontFamily.includes(',')) {
        const formattedFontName = fontFamily.replace(/\s+/g, '+');
        fontImport = `@import url('https://fonts.googleapis.com/css2?family=${formattedFontName}:wght@400;500;600;700&display=swap');`;
      }

      const styles = `
        ${fontImport}
        :host {
          display: block;
          font-family: ${fontFamily === 'System' ? 'system-ui, -apple-system, sans-serif' : (fontFamily.includes(',') ? fontFamily : `"${fontFamily}", sans-serif`)};
          width: 100%;
          max-width: ${settings.width || '100%'};
          background-color: ${settings.theme?.backgroundColor || 'transparent'};
          padding: ${settings.theme?.formPadding || (settings.theme?.backgroundColor ? '24px' : '0')};
          margin: ${settings.theme?.formMargin || '0 auto'};
          border-radius: ${settings.theme?.formRadius || (settings.theme?.backgroundColor ? '12px' : '0')};
        }
        * { box-sizing: border-box; }
        form {
          display: flex;
          flex-direction: ${settings.progressPosition === 'left' ? 'row' : settings.progressPosition === 'right' ? 'row-reverse' : settings.progressPosition === 'bottom' ? 'column-reverse' : 'column'};
          gap: 32px;
          position: relative;
        }
        .ff-steps-container {
          flex: 1;
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: ${settings.spacing || '16px'};
          align-content: start;
        }
        .ff-field { display: flex; flex-direction: column; gap: 6px; grid-column: span 2; }
        .ff-field.ff-half { grid-column: span 1; }
        @media (max-width: 480px) { .ff-field.ff-half { grid-column: span 2; } }
        .ff-label { font-size: ${settings.theme?.labelSize || '13px'}; font-weight: 500; color: ${settings.theme?.labelColor || '#16181D'}; }
        .ff-required { color: #E5484D; margin-left: 2px; }
        .ff-input, select.ff-input {
          width: 100%; height: 40px; border: ${settings.theme?.inputBorder || '1px solid #E5E7EB'}; border-radius: ${settings.theme?.inputRadius || '8px'};
          padding: 0 12px; font-size: 14px; color: ${settings.theme?.inputTextColor || '#16181D'}; background: ${settings.theme?.inputBackgroundColor || '#fff'};
          transition: all 0.2s; font-family: inherit;
          ${settings.theme?.inputShadow ? 'box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);' : ''}
        }
        .ff-input:focus { outline: none; border-color: #2F5DF2; box-shadow: 0 0 0 1px #2F5DF2; }
        textarea.ff-input { height: auto; min-height: 80px; padding: 10px 12px; resize: vertical; }
        .ff-radio-group, .ff-check-row { display: flex; flex-direction: column; gap: 8px; }
        .ff-check-row label, .ff-radio-group label { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #16181D; font-weight: 400; }
        .ff-file { border: 1.5px dashed #E5E7EB; border-radius: 8px; padding: 14px; text-align: center; font-size: 12px; color: #9498A2; }
        /* ── New field types ── */
        .ff-rating { display: flex; gap: 6px; }
        .ff-star { font-size: 24px; cursor: pointer; color: #E5E7EB; transition: color 0.15s; user-select: none; }
        .ff-star.active, .ff-star:hover { color: #F59E0B; }
        .ff-slider-wrap { display: flex; flex-direction: column; gap: 4px; }
        .ff-slider-wrap input[type=range] { width: 100%; accent-color: #2F5DF2; }
        .ff-slider-labels { display: flex; justify-content: space-between; font-size: 11px; color: #9498A2; }
        .ff-otp-wrap { display: flex; gap: 8px; }
        .ff-otp-digit { width: 42px; height: 42px; text-align: center; font-size: 18px; font-weight: 700; border: 2px solid #E5E7EB; border-radius: 8px; background: #fff; color: #16181D; outline: none; transition: border-color 0.2s; }
        .ff-otp-digit:focus { border-color: #2F5DF2; box-shadow: 0 0 0 1px #2F5DF2; }
        .ff-signature-pad { border: 1.5px dashed #E5E7EB; border-radius: 8px; padding: 16px; text-align: center; font-size: 12px; color: #9498A2; background: #FAFAFA; cursor: crosshair; position: relative; height: 100px; display: flex; align-items: center; justify-content: center; }
        .ff-address-wrap { display: flex; flex-direction: column; gap: 8px; }
        .ff-address-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .ff-name-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .ff-button-group { display: flex; flex-wrap: wrap; gap: 8px; }
        .ff-btn-opt { padding: 8px 16px; border-radius: 999px; border: 1.5px solid #E5E7EB; font-size: 13px; color: #61646C; cursor: pointer; transition: all 0.15s; background: #fff; }
        .ff-btn-opt.selected, .ff-btn-opt:hover { border-color: #2F5DF2; color: #2F5DF2; background: #EBF0FE; }
        .ff-image-choices { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
        .ff-img-opt { border: 1.5px solid #E5E7EB; border-radius: 8px; padding: 10px; text-align: center; cursor: pointer; transition: all 0.15s; background: #fff; }
        .ff-img-opt.selected, .ff-img-opt:hover { border-color: #2F5DF2; background: #EBF0FE; }
        .ff-img-opt img { width: 100%; height: 60px; object-fit: cover; border-radius: 6px; margin-bottom: 6px; }
        .ff-color-wrap { display: flex; align-items: center; gap: 10px; }
        .ff-color-wrap input[type=color] { width: 40px; height: 40px; border: 1px solid #E5E7EB; border-radius: 8px; cursor: pointer; padding: 2px; }
        .ff-spacer { display: block; }
        .ff-html-block { font-size: 13px; color: #16181D; }
        .ff-pw-wrap { position: relative; }
        .ff-pw-toggle { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: #9498A2; padding: 0; font-size: 14px; }
        .ff-heading { font-size: 17px; font-weight: 700; color: #16181D; grid-column: span 2; }
        .ff-paragraph { font-size: 13px; color: #61646C; grid-column: span 2; }
        .ff-divider { border: none; border-top: 1px solid #E5E7EB; grid-column: span 2; margin: 0; }
        .ff-button {
          background-color: ${settings.buttonColor || '#2F5DF2'}; color: #fff; border: none;
          border-radius: ${settings.buttonRadius !== undefined ? settings.buttonRadius : 8}px;
          padding: 0 16px; height: 40px; font-size: 14px; font-weight: 500; cursor: pointer;
          transition: opacity 0.2s; font-family: inherit; display: flex; align-items: center;
          justify-content: center; grid-column: span 2;
        }
        .ff-button:hover { opacity: 0.9; }
        .ff-button:disabled { opacity: 0.5; cursor: not-allowed; }
        .ff-help { font-size: 12px; color: #9498A2; margin: 0; }
        .ff-success {
          padding: 16px; background: #F3FDF8; border: 1px solid #30A46C; color: #30A46C;
          border-radius: 8px; font-size: 14px; text-align: center;
        }
        .ff-error-text { font-size: 12px; color: #E5484D; margin: 0; }
        /* ── Multi-step ── */
        .ff-progress-wrap { 
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: ${settings.progressPosition === 'left' || settings.progressPosition === 'right' ? '0 0 200px' : 'none'};
        }
        .ff-progress-header { display: flex; justify-content: space-between; align-items: baseline; }
        .ff-step-label { font-size: 14px; font-weight: 600; color: #111827; }
        .ff-step-pct { font-size: 13px; font-weight: 500; color: #6B7280; }
        .ff-progress-bar-bg { 
          background: #F3F4F6; 
          border-radius: 999px; 
          overflow: hidden;
          ${settings.progressPosition === 'left' || settings.progressPosition === 'right' ? 'width: 6px; height: 100%; min-height: 200px;' : 'height: 6px; width: 100%;'}
        }
        .ff-progress-bar { 
          background: ${settings.buttonColor || '#2F5DF2'}; 
          border-radius: 999px; 
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          ${settings.progressPosition === 'left' || settings.progressPosition === 'right' ? 'width: 100%; height: 0%;' : 'height: 100%; width: 0%;'}
        }
        .ff-nav-btns { display: flex; gap: 8px; margin-top: 8px; grid-column: span 2; }
        .ff-prev-btn { flex: 0 0 auto; background: #fff; border: 1px solid #E5E7EB; color: #61646C; border-radius: 8px; padding: 0 16px; height: 40px; font-size: 14px; cursor: pointer; transition: all 0.2s; font-family: inherit; }
        .ff-prev-btn:hover { border-color: ${settings.buttonColor || '#2F5DF2'}; color: ${settings.buttonColor || '#2F5DF2'}; }
        .ff-next-btn { flex: 1; background: ${settings.buttonColor || '#2F5DF2'}; color: #fff; border: none; border-radius: 8px; height: 40px; font-size: 14px; font-weight: 500; cursor: pointer; transition: opacity 0.2s; font-family: inherit; }
        .ff-next-btn:hover { opacity: 0.9; }
        
        /* ── Transitions ── */
        .ff-step {
           animation: ffFadeInUp 0.4s ease forwards;
        }
        @keyframes ffFadeInUp {
           from { opacity: 0; transform: translateY(10px); }
           to { opacity: 1; transform: translateY(0); }
        }

        /* ── Custom CSS ── */
        ${settings.theme?.customCss || ''}
      `;

      // ── Helper: render a single field ──────────────────────────────────────
      function renderField(f) {
        var half = f.width === 'half' ? ' ff-half' : '';
        var req = f.required ? 'required' : '';
        var ph = escapeHtml(f.placeholder || '');
        var customCss = f.style && f.style.cssClass ? ' ' + escapeHtml(f.style.cssClass) : '';
        var condAttr = f.conditions && f.conditions.length ? ` data-cond="${escapeHtml(JSON.stringify(f.conditions))}"` : '';
        var wrapStart = `<div id="ff-wrap-${f.id}" class="ff-field${half}${customCss}"${condAttr}>`;
        var wrapEnd = `</div>`;

        if (f.type === 'heading')   return `${wrapStart}<div class="ff-heading">${escapeHtml(f.label)}</div>${wrapEnd}`;
        if (f.type === 'paragraph') return `${wrapStart}<p class="ff-paragraph">${escapeHtml(f.label)}</p>${wrapEnd}`;
        if (f.type === 'divider')   return `${wrapStart}<hr class="ff-divider" />${wrapEnd}`;
        if (f.type === 'spacer')    return `${wrapStart}<div class="ff-spacer" style="height:${f.min||24}px"></div>${wrapEnd}`;
        if (f.type === 'html')      return `${wrapStart}<div class="ff-html-block">${f.htmlContent||''}</div>${wrapEnd}`;
        if (f.type === 'image') {
           if (f.imageUrl) return `${wrapStart}<img src="${escapeHtml(f.imageUrl)}" alt="${escapeHtml(f.label)}" style="max-width:100%;border-radius:8px;"/>${wrapEnd}`;
           return `${wrapStart}<div style="padding:24px;border:1.5px dashed #E5E7EB;text-align:center;border-radius:8px;color:#9498A2;font-size:12px;">[Image Embed]</div>${wrapEnd}`;
        }
        if (f.type === 'video') {
           if (f.videoUrl) {
             var isYoutube = f.videoUrl.indexOf('youtube.com') !== -1 || f.videoUrl.indexOf('youtu.be') !== -1;
             var isVimeo = f.videoUrl.indexOf('vimeo.com') !== -1;
             var embedUrl = f.videoUrl;
             if (isYoutube) {
                var vidId = f.videoUrl.split('v=')[1] || f.videoUrl.split('youtu.be/')[1];
                if (vidId) { vidId = vidId.split('&')[0]; embedUrl = 'https://www.youtube.com/embed/' + vidId; }
             } else if (isVimeo) {
                var vidId = f.videoUrl.split('vimeo.com/')[1];
                if (vidId) embedUrl = 'https://player.vimeo.com/video/' + vidId;
             }
             return `${wrapStart}<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:8px;"><iframe src="${escapeHtml(embedUrl)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe></div>${wrapEnd}`;
           }
           return `${wrapStart}<div style="padding:24px;background:#111827;text-align:center;border-radius:8px;color:#fff;font-size:12px;">[Video Embed]</div>${wrapEnd}`;
        }
        
        // Auto-fill from URL params
        var urlParams = new URLSearchParams(window.location.search);
        var prefill = urlParams.get(f.id) || urlParams.get(f.label) || f.defaultValue || '';
        
        if (f.type === 'hidden')    return `<input type="hidden" id="${f.id}" name="${f.id}" value="${escapeHtml(prefill)}"/>`;

        var labelHtml = '';
        var noTopLabel = ['checkbox'].includes(f.type) || (f.style && f.style.hideLabel);
        if (!noTopLabel) {
          var lblStyle = f.style && f.style.labelColor ? ` style="color:${escapeHtml(f.style.labelColor)}"` : '';
          labelHtml = `<label class="ff-label"${lblStyle} for="${f.id}">${escapeHtml(f.label)}${f.required?'<span class="ff-required">*</span>':''}</label>`;
        }

        var inner = '';
        if (f.type === 'textarea') {
          inner = `<textarea id="${f.id}" name="${f.id}" class="ff-input" placeholder="${ph}" ${req}>${escapeHtml(prefill)}</textarea>`;
        } else if (['dropdown','country','state'].includes(f.type)) {
          var isState = f.type==='state';
          var cls = isState ? 'ff-input ff-state-select' : f.type==='country' ? 'ff-input ff-country-select' : 'ff-input';
          var opts = f.type==='country' ? COUNTRIES_EMB : isState ? STATES_EMB_MAP["United States"] : (f.options||[]);
          inner = `<select id="${f.id}" name="${f.id}" class="${cls}" ${req}><option value="">${escapeHtml(f.placeholder||'Select…')}</option>${opts.map(o=>`<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('')}</select>`;
        } else if (f.type === 'radio') {
          inner = `<div class="ff-radio-group">${(f.options&&f.options.length?f.options:['Option 1','Option 2']).map((o,i)=>`<label><input type="radio" name="${f.id}" value="${escapeHtml(o)}" ${f.required&&i===0?'required':''}/> ${escapeHtml(o)}</label>`).join('')}</div>`;
        } else if (f.type === 'checkbox') {
          inner = `<div class="ff-check-row"><label><input type="checkbox" id="${f.id}" name="${f.id}" value="true" ${req}/> ${escapeHtml(f.placeholder||f.label)}</label></div>`;
        } else if (f.type === 'multi_select') {
          inner = `<div class="ff-radio-group">${(f.options&&f.options.length?f.options:['Option 1','Option 2']).map(o=>`<label><input type="checkbox" name="${f.id}[]" value="${escapeHtml(o)}" data-multi="1"/> ${escapeHtml(o)}</label>`).join('')}</div>`;
        } else if (f.type === 'button_group') {
          inner = `<input type="hidden" id="${f.id}" name="${f.id}" ${req}/><div class="ff-button-group">${(f.options&&f.options.length?f.options:['Option 1','Option 2']).map(o=>`<button type="button" class="ff-btn-opt" data-val="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}</div>`;
        } else if (f.type === 'image_choice') {
          inner = `<input type="hidden" id="${f.id}" name="${f.id}" ${req}/><div class="ff-image-choices">${(f.options&&f.options.length?f.options:['Option 1','Option 2']).map(o=>`<div class="ff-img-opt" data-val="${escapeHtml(o)}"><div style="height:48px;background:#F3F4F6;border-radius:6px;margin-bottom:6px"></div><span style="font-size:12px">${escapeHtml(o)}</span></div>`).join('')}</div>`;
        } else if (f.type === 'file') {
          inner = `<input type="file" id="${f.id}" name="${f.id}" class="ff-input" style="height:auto;padding:8px 12px;" ${req}/>`;
        } else if (f.type === 'rating') {
          var stars = f.starCount||5;
          inner = `<input type="hidden" id="${f.id}" name="${f.id}" value="0" ${req}/><div class="ff-rating">${Array.from({length:stars}).map((_,i)=>`<span class="ff-star">★</span>`).join('')}</div>`;
        } else if (f.type === 'slider') {
          inner = `<div class="ff-slider-wrap"><div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="font-size:11px;color:#9498A2">${f.min||0}</span><b class="ff-slider-val" style="font-size:13px;color:#2F5DF2">${f.min||0}</b><span style="font-size:11px;color:#9498A2">${f.max||100}</span></div><input type="range" id="${f.id}" name="${f.id}" min="${f.min||0}" max="${f.max||100}" step="${f.stepSize||1}" value="${f.min||0}" ${req}/></div>`;
        } else if (f.type === 'signature') {
          inner = `<div><canvas class="ff-signature-pad" style="width:100%;height:120px;border:1.5px dashed #E5E7EB;border-radius:8px;cursor:crosshair;background:#fff;touch-action:none;"></canvas><input type="hidden" id="${f.id}" name="${f.id}" ${req}/><div style="text-align:right;margin-top:4px;"><button type="button" class="ff-sig-clear" style="font-size:11px;color:#9498A2;background:none;border:none;cursor:pointer;">Clear signature</button></div></div>`;
        } else if (f.type === 'color') {
          inner = `<div class="ff-color-wrap"><input type="color" id="${f.id}" name="${f.id}" value="#000000" ${req}/><input type="text" class="ff-input" value="#000000" style="width:120px;font-family:monospace;font-size:13px;" oninput="this.previousElementSibling.value=this.value"/></div>`;
        } else if (f.type === 'password') {
          inner = `<div class="ff-pw-wrap"><input type="password" id="${f.id}" name="${f.id}" class="ff-input" placeholder="${ph}" ${req}/><button type="button" class="ff-pw-toggle">👁</button></div>`;
        } else if (f.type === 'address') {
          inner = `<div class="ff-address-wrap"><input type="text" id="${f.id}_street" name="${f.id}_street" class="ff-input" placeholder="Street address" ${req}/><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="text" name="${f.id}_city" class="ff-input" placeholder="City"/><input type="text" name="${f.id}_state" class="ff-input" placeholder="State"/></div><input type="text" name="${f.id}_zip" class="ff-input" placeholder="ZIP / Postal code"/></div>`;
        } else if (f.type === 'name') {
          inner = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="text" id="${f.id}_first" name="${f.id}_first" class="ff-input" placeholder="First name" ${req}/><input type="text" name="${f.id}_last" class="ff-input" placeholder="Last name"/></div>`;
        } else if (f.type === 'calculated') {
          inner = `<input type="hidden" id="${f.id}" name="${f.id}"/><div id="ff-calc-${f.id}" class="ff-input" style="background:#EBF0FE;color:#2F5DF2;display:flex;align-items:center;cursor:default">= ${escapeHtml(f.formula||'formula')}</div>`;
        } else if (f.type === 'payment') {
          inner = `<input type="hidden" id="${f.id}" name="${f.id}" value="${f.paymentAmount || 0}"/><div style="padding:16px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;display:flex;align-items:center;justify-content:space-between;"><span style="font-size:14px;font-weight:600;color:#111827;">Payment Total</span><span style="font-size:16px;font-weight:700;color:#111827;">${escapeHtml(f.paymentCurrency || 'USD')} ${f.paymentAmount || 0}</span></div><p style="font-size:12px;color:#6B7280;margin-top:8px;">You will be redirected to complete payment securely after submitting the form.</p>`;
        } else {
          var t = ['email','number','date','time','url'].includes(f.type)?f.type:f.type==='phone'?'tel':'text';
          inner = `<input type="${t}" id="${f.id}" name="${f.id}" class="ff-input" placeholder="${ph}" value="${escapeHtml(prefill)}" ${req}/>`;
        }

        var customCss = f.style && f.style.cssClass ? ' ' + escapeHtml(f.style.cssClass) : '';
        var inlineStyle = '';
        if (f.style) {
          var s = [];
          if(f.style.borderRadius) s.push('border-radius:'+escapeHtml(f.style.borderRadius));
          if(f.style.backgroundColor) s.push('background-color:'+escapeHtml(f.style.backgroundColor));
          if(f.style.borderColor) s.push('border-color:'+escapeHtml(f.style.borderColor));
          if(f.style.textColor) s.push('color:'+escapeHtml(f.style.textColor));
          if(f.style.padding) s.push('padding:'+escapeHtml(f.style.padding));
          if(f.style.fontSize) s.push('font-size:'+escapeHtml(f.style.fontSize));
          if(f.style.boxShadow) s.push('box-shadow:'+escapeHtml(f.style.boxShadow));
          if(s.length) inlineStyle = ' style="'+s.join(';')+'"';
        }
        if (inlineStyle) {
          inner = inner.replace(/class="(ff-input|ff-otp-digit|ff-btn-opt|ff-img-opt|ff-signature-pad)"/g, 'class="$1"' + inlineStyle);
        }

        var helpHtml = f.helpText ? `<p class="ff-help">${escapeHtml(f.helpText)}</p>` : '';
        return `${wrapStart}${labelHtml}${inner}${helpHtml}${wrapEnd}`;
      }

      // ── Multi-step detection ────────────────────────────────────────────────
      var isConversational = settings.layout === 'conversational';
      if (isConversational) {
        fields.forEach((f, i) => { f.step = i + 1; });
      }
      var allStepNums = [...new Set(fields.map(f => f.step || 1))].sort((a,b)=>a-b);
      var totalSteps = allStepNums.length;
      var isMulti = totalSteps > 1;

      var html = `<style>${styles}</style><form id="ff-form" style="position:relative">`;

      if (isMulti) {
        var isVertical = settings.progressPosition === 'left' || settings.progressPosition === 'right';
        var pct = Math.round(100/totalSteps);
        var barStyle = isVertical ? `height:${pct}%;width:100%` : `width:${pct}%;height:100%`;
        
        html += `<div class="ff-progress-wrap"><div class="ff-progress-header" style="${isVertical ? 'flex-direction:column;gap:4px;' : ''}"><span id="ff-step-lbl" class="ff-step-label">Step 1 of ${totalSteps}</span><span id="ff-step-pct" class="ff-step-pct">0% Complete</span></div><div class="ff-progress-bar-bg"><div id="ff-prog-bar" class="ff-progress-bar" style="${barStyle}"></div></div></div>`;
        
        html += `<div class="ff-steps-container">`;
        allStepNums.forEach((sn,si) => {
          html += `<div class="ff-step" id="ff-step-${sn}" style="${si>0?'display:none':''} grid-column: span 2; display: ${si>0?'none':'grid'}; grid-template-columns: repeat(2, 1fr); gap: ${settings.spacing || '16px'};">`;
          fields.filter(f=>(f.step||1)===sn).forEach(f=>{ html += renderField(f); });
          html += `</div>`;
        });
        html += `<div class="ff-nav-btns"><button type="button" id="ff-prev" class="ff-prev-btn" style="display:none">← Back</button><button type="button" id="ff-next" class="ff-next-btn">Continue →</button><button type="submit" id="ff-sub" class="ff-button" style="display:none">${escapeHtml(settings.buttonText||'Submit')}</button></div></div>`;
      } else {
        html += `<div class="ff-steps-container">`;
        fields.forEach(f=>{ html += renderField(f); });
        html += `<div style="position:absolute;left:-9999px;" aria-hidden="true"><input type="text" name="_hp" tabindex="-1" autocomplete="off"/></div>`;
        html += `<button type="submit" class="ff-button">${escapeHtml(settings.buttonText||'Submit')}</button></div>`;
      }

      html += `</form><div id="ff-message" style="display:none;margin-top:16px;"></div>`;
      this.shadowRoot.innerHTML = html;

      var form = this.shadowRoot.getElementById('ff-form');
      var msg  = this.shadowRoot.getElementById('ff-message');
      var submitBtn = form.querySelector('#ff-sub') || form.querySelector('.ff-button');

      // ── Logic Evaluation ──────────────────────────────────────────────────
      var evaluateLogic = function() {
        var getVal = function(id) {
          var inputs = Array.from(form.querySelectorAll(`[name="${id}"], [name="${id}[]"]`));
          if (!inputs.length) {
            var comp = Array.from(form.querySelectorAll(`[name^="${id}_"]`));
            if (comp.length) return comp.map(i => i.value).join(' ').replace(/\s+/g, ' ').trim();
            return '';
          }
          if (inputs[0].type === 'radio' || inputs[0].type === 'checkbox') {
             return inputs.filter(i => i.checked).map(i => i.value).join(',');
          }
          return inputs[0].value;
        };

        var wraps = this.shadowRoot.querySelectorAll('[data-cond]');
        wraps.forEach(w => {
          try {
            var conds = JSON.parse(w.getAttribute('data-cond') || '[]');
            if (!conds.length) return;
            var show = true;
            for (var i=0; i<conds.length; i++) {
              var c = conds[i];
              var match = false;
              var cVal = (c.value || '').toLowerCase();
              var fVal = (getVal(c.fieldId) || '').toLowerCase();
              
              if (c.operator === 'equals') match = (fVal === cVal);
              else if (c.operator === 'not_equals') match = (fVal !== cVal);
              else if (c.operator === 'contains') match = fVal.includes(cVal);
              else if (c.operator === 'is_empty') match = (fVal === '');
              else if (c.operator === 'is_not_empty') match = (fVal !== '');
              
              if (!match) { show = false; break; }
            }
            w.style.display = show ? '' : 'none';
            w.querySelectorAll('input, select, textarea').forEach(inp => {
               if (inp.name !== '_hp') inp.disabled = !show;
            });
          } catch(e) {}
        });
        
        if (typeof this.updateStepUI === 'function') this.updateStepUI();
      }.bind(this);

      form.addEventListener('change', evaluateLogic);
      form.addEventListener('input', evaluateLogic);
      // Run logic eval right away, and wait for any other initialization to finish
      setTimeout(evaluateLogic, 50);

      // ── Multi-step navigation ───────────────────────────────────────────────
      if (isMulti) {
        var curStep = 1;
        var prev = this.shadowRoot.getElementById('ff-prev');
        var next = this.shadowRoot.getElementById('ff-next');
        var sub = this.shadowRoot.getElementById('ff-sub');

        var updateUI = function() {
          var idx = allStepNums.indexOf(curStep);
          var nextVisibleIdx = typeof getNextVisibleIdx === 'function' ? getNextVisibleIdx(idx) : idx;
          var pct = Math.round(((idx+1)/totalSteps)*100);
          var lbl = this.shadowRoot.getElementById('ff-step-lbl');
          var pctEl = this.shadowRoot.getElementById('ff-step-pct');
          var bar  = this.shadowRoot.getElementById('ff-prog-bar');
          var prev = this.shadowRoot.getElementById('ff-prev');
          var next = this.shadowRoot.getElementById('ff-next');
          var sub  = this.shadowRoot.getElementById('ff-sub');
          if(lbl)  lbl.textContent = `Step ${idx+1} of ${totalSteps}`;
          if(pctEl) pctEl.textContent = pct+'% Complete';
          if(bar) {
            if (isVertical) {
              bar.style.height = pct+'%';
            } else {
              bar.style.width = pct+'%';
            }
          }
          if(prev) prev.style.display = idx===0?'none':'';
          var hasNext = typeof getNextVisibleIdx === 'function' ? (nextVisibleIdx > idx) : (idx < allStepNums.length - 1);
          if(next) next.style.display = hasNext ? '' : 'none';
          if(sub)  sub.style.display  = hasNext ? 'none' : '';
        }.bind(this);

        var validateStep = function(sn) {
          var el = this.shadowRoot.getElementById(`ff-step-${sn}`);
          if(!el) return true;
          var ok=true;
          
          var wrappers = el.querySelectorAll('.ff-field');
          wrappers.forEach(w => {
            if (w.style.display === 'none') return;
            var reqInps = Array.from(w.querySelectorAll('[required]:not(:disabled)'));
            if (!reqInps.length) return;
            
            if (reqInps[0].type === 'radio' || reqInps[0].type === 'checkbox') {
              var checked = reqInps.some(i => i.checked);
              var optDiv = w.querySelector('.ff-options');
              if (optDiv) optDiv.style.border = checked ? '' : '1px solid #E5484D';
              if (optDiv) optDiv.style.borderRadius = checked ? '' : '8px';
              if (optDiv) optDiv.style.padding = checked ? '' : '4px';
              if (!checked) { if(ok) reqInps[0].focus(); ok = false; }
            } else {
              reqInps.forEach(inp => {
                if (inp.type !== 'hidden') inp.style.borderColor = '';
                var cw = inp.nextElementSibling;
                if (inp.type === 'hidden' && cw) cw.style.border = '';
                
                if(!inp.value || inp.value.trim() === '') {
                  if (inp.type !== 'hidden') {
                    inp.style.borderColor = '#E5484D';
                    if(ok) inp.focus();
                  } else if (cw) {
                    cw.style.border = '1px solid #E5484D';
                    cw.style.borderRadius = '8px';
                  }
                  ok = false;
                }
              });
            }
          });
          return ok;
        }.bind(this);

        var showStep = function(sn) {
          allStepNums.forEach(s=>{
            var el=this.shadowRoot.getElementById(`ff-step-${s}`);
            if(el)el.style.display=s===sn?'':'none';
          });
          curStep=sn; updateUI();
        }.bind(this);

        var getNextVisibleIdx = function(startIdx) {
          for(var i=startIdx+1; i<allStepNums.length; i++) {
             var stepEl = this.shadowRoot.getElementById(`ff-step-${allStepNums[i]}`);
             if (!stepEl) continue;
             var fields = Array.from(stepEl.querySelectorAll('.ff-field'));
             if (fields.length === 0) return i; 
             if (fields.some(f => f.style.display !== 'none')) return i;
          }
          return startIdx; // fallback
        }.bind(this);

        var getPrevVisibleIdx = function(startIdx) {
          for(var i=startIdx-1; i>=0; i--) {
             var stepEl = this.shadowRoot.getElementById(`ff-step-${allStepNums[i]}`);
             if (!stepEl) continue;
             var fields = Array.from(stepEl.querySelectorAll('.ff-field'));
             if (fields.length === 0) return i;
             if (fields.some(f => f.style.display !== 'none')) return i;
          }
          return startIdx; // fallback
        }.bind(this);

        var nextBtn = this.shadowRoot.getElementById('ff-next');
        var prevBtn = this.shadowRoot.getElementById('ff-prev');
        if(nextBtn) nextBtn.addEventListener('click',()=>{
          if(!validateStep(curStep)) return;
          var idx=allStepNums.indexOf(curStep);
          var nextIdx = getNextVisibleIdx(idx);
          if(nextIdx > idx) showStep(allStepNums[nextIdx]);
        });
        if(prevBtn) prevBtn.addEventListener('click',()=>{
          var idx=allStepNums.indexOf(curStep);
          var prevIdx = getPrevVisibleIdx(idx);
          if(prevIdx < idx) showStep(allStepNums[prevIdx]);
        });

        // ── Conversational auto-advance ──────────────────────────────────────────
        if (isConversational) {
          form.addEventListener('keydown', e => {
            if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.type !== 'submit') {
              e.preventDefault();
              if(nextBtn && nextBtn.style.display !== 'none') {
                nextBtn.click();
              } else if (sub && sub.style.display !== 'none') {
                sub.click();
              }
            }
          });
          form.addEventListener('change', e => {
            var el = e.target;
            // For radio buttons, selects, or hidden inputs (from button_group/image_choice)
            if (el.type === 'radio' || el.tagName === 'SELECT' || el.type === 'hidden') {
               setTimeout(() => {
                 if(nextBtn && nextBtn.style.display !== 'none') {
                   nextBtn.click();
                 }
               }, 350);
            }
          });
        }
        
        // Also update the UI whenever conditions are evaluated, in case the last step becomes hidden
        this.updateStepUI = updateUI;
        updateUI();
      }

      // ── Rating interactivity ──────────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-rating').forEach(rw=>{
        var stars=rw.querySelectorAll('.ff-star');
        var inp=rw.previousElementSibling;
        stars.forEach((s,i)=>{
          s.addEventListener('mouseenter',()=>stars.forEach((x,j)=>{x.style.color=j<=i?'#F59E0B':'#E5E7EB';}));
          s.addEventListener('mouseleave',()=>{var v=inp?parseInt(inp.value):0;stars.forEach((x,j)=>{x.style.color=j<v?'#F59E0B':'#E5E7EB';});});
          s.addEventListener('click',()=>{if(inp){inp.value=i+1;inp.dispatchEvent(new Event('change', {bubbles:true}));}stars.forEach((x,j)=>{x.style.color=j<=i?'#F59E0B':'#E5E7EB';});});
        });
      });

      // ── Slider interactivity ──────────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-slider-wrap input[type=range]').forEach(sl=>{
        var d=sl.parentElement.querySelector('.ff-slider-val');
        if(d){d.textContent=sl.value;sl.addEventListener('input',()=>{d.textContent=sl.value;});}
      });

      // ── Button group interactivity ────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-button-group').forEach(bg=>{
        var btns=bg.querySelectorAll('.ff-btn-opt');
        var hi=bg.previousElementSibling;
        btns.forEach(b=>b.addEventListener('click',()=>{
          btns.forEach(x=>x.classList.remove('selected'));
          b.classList.add('selected');
          if(hi){hi.value=b.dataset.val||b.textContent;hi.dispatchEvent(new Event('change',{bubbles:true}));}
        }));
      });

      // ── Image choice interactivity ────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-image-choices').forEach(ic=>{
        var opts=ic.querySelectorAll('.ff-img-opt');
        var hi=ic.previousElementSibling;
        opts.forEach(o=>o.addEventListener('click',()=>{
          opts.forEach(x=>x.classList.remove('selected'));
          o.classList.add('selected');
          if(hi){hi.value=o.dataset.val||'';hi.dispatchEvent(new Event('change',{bubbles:true}));}
        }));
      });

      // ── Password toggle ───────────────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-pw-toggle').forEach(b=>{
        b.addEventListener('click',()=>{var inp=b.previousElementSibling;inp.type=inp.type==='password'?'text':'password';b.textContent=inp.type==='password'?'👁':'🙈';});
      });

      // ── Signature interactivity ───────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-signature-pad').forEach(canvas => {
        var ctx = canvas.getContext('2d');
        var isDrawing = false;
        var hi = canvas.parentElement.querySelector('input[type="hidden"]');
        var clearBtn = canvas.parentElement.querySelector('.ff-sig-clear');
        
        var getPos = (e) => {
          var rect = canvas.getBoundingClientRect();
          var x = e.clientX, y = e.clientY;
          if (e.touches && e.touches.length > 0) {
            x = e.touches[0].clientX; y = e.touches[0].clientY;
          }
          return { x: x - rect.left, y: y - rect.top };
        };
        
        var start = (e) => {
          e.preventDefault();
          isDrawing = true;
          var pos = getPos(e);
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
        };
        
        var draw = (e) => {
          if (!isDrawing) return;
          e.preventDefault();
          var pos = getPos(e);
          ctx.lineTo(pos.x, pos.y);
          ctx.stroke();
        };
        
        var stop = () => {
          if (isDrawing) {
            isDrawing = false;
            if (hi) hi.value = canvas.toDataURL();
            hi.dispatchEvent(new Event('change', {bubbles:true}));
          }
        };
        
        canvas.addEventListener('mousedown', start);
        canvas.addEventListener('mousemove', draw);
        window.addEventListener('mouseup', stop);
        canvas.addEventListener('touchstart', start);
        canvas.addEventListener('touchmove', draw);
        window.addEventListener('touchend', stop);
        
        if (clearBtn) {
          clearBtn.addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if(hi) hi.value = '';
          });
        }
        
        setTimeout(() => {
          canvas.width = canvas.offsetWidth;
          canvas.height = canvas.offsetHeight;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#000';
        }, 100);
      });

      // ── Calculated field interactivity ─────────────────────────────────────
      var calcFields = fields.filter(f => f.type === 'calculated');
      if (calcFields.length > 0) {
        var evalCalc = () => {
          calcFields.forEach(cf => {
            var el = this.shadowRoot.getElementById(`ff-calc-${cf.id}`);
            if (el && cf.formula) {
               var formula = cf.formula;
               var expr = formula.replace(/{([^}]+)}/g, (match, fid) => {
                  var inp = this.shadowRoot.getElementById(fid);
                  if (inp) { return parseFloat(inp.value) || 0; }
                  return 0;
               });
               try {
                 var res = eval(expr);
                 el.textContent = '= ' + res;
                 var hi = this.shadowRoot.getElementById(cf.id);
                 if (hi) hi.value = res;
               } catch(e) {}
            }
          });
        };
        form.addEventListener('input', evalCalc);
        form.addEventListener('change', evalCalc);
        setTimeout(evalCalc, 200);
      }

      // ── Form submit ───────────────────────────────────────────────────────
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        var hp = form.querySelector('input[name="_hp"]');
        if(hp&&hp.value){form.style.display='none';msg.style.display='block';msg.className='ff-success';msg.textContent=settings.successMessage||'Successfully submitted!';return;}
        if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Submitting…';}
        var fd=new FormData(form);fd.delete('_hp');
        var data={};
        var fileUploadPromises = [];
        
        for (var pair of fd.entries()) {
           var k = pair[0], v = pair[1];
           
           if (v instanceof File && v.name && v.size > 0) {
             // It's a file upload, queue it
             (function(key, fileObj) {
               var uploadFd = new FormData();
               uploadFd.append('file', fileObj);
               uploadFd.append('formId', config.id);
               
               var p = fetch(`${host}/api/upload`, {
                 method: 'POST',
                 body: uploadFd
               }).then(res => res.json()).then(resData => {
                 if (!resData.success) throw new Error(resData.error || 'Upload failed');
                 return { key: key, url: resData.url, isArray: key.endsWith('[]') };
               });
               fileUploadPromises.push(p);
             })(k, v);
             continue;
           } else if (v instanceof File) {
             // Empty file input, ignore
             continue;
           }

           if (k.endsWith('[]')) {
             k = k.slice(0, -2);
             if (!data[k]) data[k] = [];
             data[k].push(v);
           } else {
             data[k] = v;
           }
        }
        try {
          var timeToComplete = this.startedAt ? Math.floor((Date.now() - this.startedAt) / 1000) : 0;
          // Wait for all file uploads to complete
          if (fileUploadPromises.length > 0) {
            if(submitBtn) submitBtn.textContent = 'Uploading files...';
            var uploadedFiles = await Promise.all(fileUploadPromises);
            uploadedFiles.forEach(function(uf) {
               var k = uf.isArray ? uf.key.slice(0, -2) : uf.key;
               if (uf.isArray) {
                 if (!data[k]) data[k] = [];
                 data[k].push(uf.url);
               } else {
                 data[k] = uf.url;
               }
            });
            if(submitBtn) submitBtn.textContent = 'Submitting...';
          }

          var payload = { 
            formId: config.id, 
            data, 
            timeToComplete,
            variant: this.getAttribute('variant'),
            utm_source: this.utmData?.utm_source,
            utm_medium: this.utmData?.utm_medium,
            utm_campaign: this.utmData?.utm_campaign
          };
          var res=await fetch(`${host}/api/submit`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
          var resData = await res.json().catch(()=>({}));
          if(!res.ok){throw new Error(resData.error||'Submission failed');}
          
          if (resData.checkoutUrl) {
            window.location.href = resData.checkoutUrl;
            return;
          }
          if (resData.razorpayOptions) {
            if (!window.Razorpay) {
              await new Promise((resolve) => {
                var script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.onload = resolve;
                document.body.appendChild(script);
              });
            }
            var options = resData.razorpayOptions;
            options.handler = function (response) {
              // Redirect to success URL with payment ID
              window.location.href = `${host}/submit-success?formId=${config.id}&paymentId=${response.razorpay_payment_id}&orderId=${response.razorpay_order_id}`;
            };
            var rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
              msg.style.display='block';msg.className='ff-error-text';msg.textContent=response.error.description||'Payment failed.';
              if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=settings.buttonText||'Submit';}
            });
            rzp.open();
            return;
          }

          form.style.display='none';msg.style.display='block';msg.className='ff-success';msg.textContent=settings.successMessage||'Successfully submitted!';
          if(settings.redirectUrl)setTimeout(()=>{window.location.href=settings.redirectUrl;},2000);
        } catch(err) {
          msg.style.display='block';msg.className='ff-error-text';msg.textContent=err.message||'An error occurred. Please try again.';
          if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=settings.buttonText||'Submit';}
        }
      });

      // ── Field Interaction Tracking (Drop-offs) ────────────────────────────
      let interactTimeout = null;
      let lastTrackedField = null;
      
      const trackFieldInteract = (e) => {
        const target = e.target;
        if (!target || !target.name) return;
        
        // Prevent spamming the API for the same field repeatedly
        if (lastTrackedField === target.name) return;
        lastTrackedField = target.name;
        
        if (interactTimeout) clearTimeout(interactTimeout);
        interactTimeout = setTimeout(() => {
          const payload = { 
            formId: config.id, 
            event: 'interact', 
            fieldId: target.name,
            variant: this.getAttribute('variant'),
            utm_source: this.utmData?.utm_source,
            utm_medium: this.utmData?.utm_medium,
            utm_campaign: this.utmData?.utm_campaign
          };
          // Best effort tracking
          fetch(`${host}/api/v1/analytics/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).catch(() => {});
        }, 1500); // 1.5s debounce to ensure they actually stopped on this field
      };

      form.addEventListener('focusin', trackFieldInteract);
      form.addEventListener('change', trackFieldInteract);

      // ── Conditional Logic Evaluation ──────────────────────────────────────
      const evaluateConditions = () => {
        const wrappers = this.shadowRoot.querySelectorAll('.ff-field[data-cond]');
        wrappers.forEach(w => {
          try {
            const conditions = JSON.parse(w.getAttribute('data-cond') || '[]');
            if (!conditions || conditions.length === 0) return;

            let allMet = true;
            for (const cond of conditions) {
              const { fieldId, operator, value } = cond;
              const targetInput = this.shadowRoot.querySelector(`[name="${fieldId}"]`) || 
                                  this.shadowRoot.querySelector(`[id="${fieldId}"]`) ||
                                  this.shadowRoot.querySelector(`[name="${fieldId}[]"]`);
              if (!targetInput) {
                allMet = false;
                break;
              }

              let currentVal = "";
              if (targetInput.dataset.multi) {
                const allChecked = this.shadowRoot.querySelectorAll(`[name="${fieldId}[]"]:checked`);
                currentVal = Array.from(allChecked).map(cb => cb.value).join(',');
              } else if (targetInput.type === 'radio' || targetInput.type === 'checkbox') {
                const checked = this.shadowRoot.querySelector(`[name="${fieldId}"]:checked`);
                currentVal = checked ? checked.value : "";
              } else {
                currentVal = targetInput.value || "";
              }

              let met = false;
              const curLower = currentVal.toLowerCase();
              const valLower = (value || "").toLowerCase();

              switch (operator) {
                case 'equals': met = (curLower === valLower); break;
                case 'not_equals': met = (curLower !== valLower); break;
                case 'contains': met = (curLower.includes(valLower)); break;
                case 'is_empty': met = (currentVal === ""); break;
                case 'is_not_empty': met = (currentVal !== ""); break;
              }
              if (!met) {
                allMet = false;
                break;
              }
            }

            if (allMet) {
              w.style.display = w.dataset.origDisplay || '';
              const requiredInputs = w.querySelectorAll('[data-was-required="true"]');
              requiredInputs.forEach(inp => {
                inp.setAttribute('required', 'true');
                inp.removeAttribute('data-was-required');
              });
            } else {
              if (w.style.display !== 'none') {
                w.dataset.origDisplay = w.style.display;
              }
              w.style.display = 'none';
              const reqInputs = w.querySelectorAll('[required]');
              reqInputs.forEach(inp => {
                inp.setAttribute('data-was-required', 'true');
                inp.removeAttribute('required');
              });
            }
          } catch(e) { console.error('Error evaluating condition', e); }
        });
        
        // Update multi-step UI (Next vs Submit buttons) if steps were hidden
        if (typeof this.updateStepUI === 'function') {
          this.updateStepUI();
        }
      };

      form.addEventListener('input', evaluateConditions);
      form.addEventListener('change', evaluateConditions);
      evaluateConditions(); // Initial evaluation

      // ── Country to State linkage ──────────────────────────────────────────
      this.shadowRoot.querySelectorAll('.ff-country-select').forEach(countrySel => {
        countrySel.addEventListener('change', () => {
          var val = countrySel.value;
          var states = STATES_EMB_MAP[val] || STATES_EMB_FALLBACK;
          var formNode = this.shadowRoot.querySelector('form');
          if (formNode) {
            var stateSel = formNode.querySelector('.ff-state-select');
            if (stateSel) {
              var ph = stateSel.options[0].text;
              stateSel.innerHTML = '<option value="">' + ph + '</option>' + states.map(s => '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>').join('');
            }
          }
        });
      });
    }
  }

  var COUNTRIES_EMB = ["Afghanistan","Argentina","Australia","Bangladesh","Belgium","Brazil","Canada","Chile","China","Colombia","Czech Republic","Denmark","Egypt","Ethiopia","Finland","France","Germany","Ghana","Greece","Hungary","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Japan","Jordan","Kenya","Malaysia","Mexico","Morocco","Netherlands","New Zealand","Nigeria","Norway","Pakistan","Peru","Philippines","Poland","Portugal","Romania","Russia","Saudi Arabia","Singapore","South Africa","South Korea","Spain","Sri Lanka","Sweden","Switzerland","Thailand","Turkey","Ukraine","United Arab Emirates","United Kingdom","United States","Venezuela","Vietnam"];
  var STATES_EMB_MAP = {
    "United States": ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"],
    "India": ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"],
    "Canada": ["Alberta","British Columbia","Manitoba","New Brunswick","Newfoundland and Labrador","Nova Scotia","Ontario","Prince Edward Island","Quebec","Saskatchewan"]
  };
  var STATES_EMB_FALLBACK = STATES_EMB_MAP["United States"];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Custom HTML Element pattern: <form-flow form="84F3H"></form-flow>
  if (!customElements.get('form-flow')) {
    customElements.define('form-flow', FormFlowElement);
  }

  // Script Embed pattern: <div id="formflow-84F3H"></div> + FormFlow.init({ formId: "84F3H" })
  // Defaults the container to #formflow-{formId} so the PRD's documented snippet works with
  // zero extra configuration; an explicit `container` selector still overrides it.
  window.FormFlow = {
    init: function (config) {
      var selector = config.container || ('#formflow-' + config.formId);
      var container = document.querySelector(selector);
      if (!container) {
        console.error('FormFlow: could not find container "' + selector + '" for form ' + config.formId);
        return;
      }
      var el = document.createElement('form-flow');
      el.setAttribute('form', config.formId);
      if (config.variant) el.setAttribute('variant', config.variant);
      el.setAttribute('host', config.host || DETECTED_HOST);
      container.appendChild(el);
    }
  };
})();
