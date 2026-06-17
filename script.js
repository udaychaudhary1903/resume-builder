(function(){
  "use strict";

  function esc(s){
    return (s || '').replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function val(id){
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function addEntry(containerId, templateId){
    var tpl = document.getElementById(templateId);
    var node = tpl.content.cloneNode(true);
    var wrapper = node.querySelector('.entry');
    wrapper.querySelector('.entry-remove').addEventListener('click', function(){
      wrapper.remove();
      render();
    });
    document.getElementById(containerId).appendChild(node);
  }

  function collectData(){
    var profile = {
      name: val('p-name'), title: val('p-title'), email: val('p-email'),
      phone: val('p-phone'), location: val('p-location'), links: val('p-links'),
      summary: val('p-summary')
    };

    var experience = Array.prototype.map.call(document.querySelectorAll('#expEntries .entry'), function(e){
      return {
        role: e.querySelector('.f-role').value.trim(),
        company: e.querySelector('.f-company').value.trim(),
        location: e.querySelector('.f-loc').value.trim(),
        start: e.querySelector('.f-start').value.trim(),
        end: e.querySelector('.f-end').value.trim(),
        current: e.querySelector('.f-current').checked,
        bullets: e.querySelector('.f-bullets').value.split('\n').map(function(x){return x.trim();}).filter(Boolean)
      };
    });

    var education = Array.prototype.map.call(document.querySelectorAll('#eduEntries .entry'), function(e){
      return {
        degree: e.querySelector('.f-degree').value.trim(),
        institution: e.querySelector('.f-institution').value.trim(),
        location: e.querySelector('.f-loc').value.trim(),
        year: e.querySelector('.f-year').value.trim(),
        grade: e.querySelector('.f-grade').value.trim()
      };
    });

    var skills = val('p-skills').split(',').map(function(s){return s.trim();}).filter(Boolean);

    var projects = Array.prototype.map.call(document.querySelectorAll('#projEntries .entry'), function(e){
      return {
        title: e.querySelector('.f-ptitle').value.trim(),
        link: e.querySelector('.f-plink').value.trim(),
        description: e.querySelector('.f-pdesc').value.trim()
      };
    });

    var certifications = Array.prototype.map.call(document.querySelectorAll('#certEntries .entry'), function(e){
      return {
        name: e.querySelector('.f-cname').value.trim(),
        issuer: e.querySelector('.f-cissuer').value.trim(),
        year: e.querySelector('.f-cyear').value.trim()
      };
    });

    return {profile: profile, experience: experience, education: education, skills: skills, projects: projects, certifications: certifications};
  }

  function updateStatus(d){
    var count = 0;
    if(d.profile.name && d.profile.email) count++;
    if(d.experience.some(function(e){return e.role && e.company;})) count++;
    if(d.education.some(function(e){return e.degree && e.institution;})) count++;
    if(d.skills.length) count++;
    var el = document.getElementById('statusLine');
    el.textContent = count + ' of 4 core sections complete';
    el.classList.toggle('complete', count === 4);
  }

  function render(){
    var d = collectData();
    var html = '';

    html += '<h1 class="r-name">' + (d.profile.name ? esc(d.profile.name) : '<span class="r-empty">Your Name</span>') + '</h1>';
    if(d.profile.title) html += '<div class="r-title">' + esc(d.profile.title) + '</div>';

    var contactBits = [d.profile.email, d.profile.phone, d.profile.location, d.profile.links].filter(Boolean).map(esc);
    html += '<div class="r-contact">' + (contactBits.length ? contactBits.join(' &middot; ') : '<span class="r-empty">email &middot; phone &middot; city &middot; links</span>') + '</div>';

    if(d.profile.summary){
      html += '<p class="r-summary">' + esc(d.profile.summary) + '</p>';
    }

    var expFiltered = d.experience.filter(function(e){return e.role || e.company;});
    if(expFiltered.length){
      html += '<div class="r-section-title">Experience</div>';
      expFiltered.forEach(function(e){
        var dates = [e.start, e.current ? 'Present' : e.end].filter(Boolean).join(' – ');
        html += '<div class="r-entry-head"><span><span class="r-role">' + esc(e.role) + '</span>' +
          (e.company ? ' — <span class="r-company">' + esc(e.company) + '</span>' : '') + '</span>' +
          '<span class="r-dates">' + esc(dates) + '</span></div>';
        if(e.location) html += '<div class="r-loc">' + esc(e.location) + '</div>';
        if(e.bullets.length) html += '<ul class="r-bullets">' + e.bullets.map(function(b){return '<li>' + esc(b) + '</li>';}).join('') + '</ul>';
      });
    }

    var eduFiltered = d.education.filter(function(e){return e.degree || e.institution;});
    if(eduFiltered.length){
      html += '<div class="r-section-title">Education</div>';
      eduFiltered.forEach(function(e){
        html += '<div class="r-entry-head"><span><span class="r-role">' + esc(e.degree) + '</span>' +
          (e.institution ? ' — <span class="r-company">' + esc(e.institution) + '</span>' : '') + '</span>' +
          '<span class="r-dates">' + esc(e.year) + '</span></div>';
        var sub = [e.location, e.grade].filter(Boolean).join(' · ');
        if(sub) html += '<div class="r-loc">' + esc(sub) + '</div>';
      });
    }

    if(d.skills.length){
      html += '<div class="r-section-title">Skills</div><div class="r-skills">' +
        d.skills.map(function(s){return '<span class="r-skill">' + esc(s) + '</span>';}).join('') + '</div>';
    }

    var projFiltered = d.projects.filter(function(p){return p.title;});
    if(projFiltered.length){
      html += '<div class="r-section-title">Projects</div>';
      projFiltered.forEach(function(p){
        html += '<div class="r-entry-head"><span class="r-role">' + esc(p.title) + '</span>' +
          (p.link ? '<span class="r-dates">' + esc(p.link) + '</span>' : '') + '</div>';
        if(p.description) html += '<p class="r-summary" style="margin-top:2px;">' + esc(p.description) + '</p>';
      });
    }

    var certFiltered = d.certifications.filter(function(c){return c.name;});
    if(certFiltered.length){
      html += '<div class="r-section-title">Certifications</div>';
      certFiltered.forEach(function(c){
        var line = [c.name, c.issuer].filter(Boolean).join(' — ');
        html += '<div class="r-entry-head"><span class="r-role">' + esc(line) + '</span><span class="r-dates">' + esc(c.year) + '</span></div>';
      });
    }

    document.getElementById('sheetContent').innerHTML = html;
    updateStatus(d);
  }

  // ---- wire up add buttons ----
  document.getElementById('addExp').addEventListener('click', function(){ addEntry('expEntries','expTemplate'); render(); });
  document.getElementById('addEdu').addEventListener('click', function(){ addEntry('eduEntries','eduTemplate'); render(); });
  document.getElementById('addProj').addEventListener('click', function(){ addEntry('projEntries','projTemplate'); render(); });
  document.getElementById('addCert').addEventListener('click', function(){ addEntry('certEntries','certTemplate'); render(); });

  // ---- "Current role" checkbox disables end date ----
  document.addEventListener('change', function(ev){
    if(ev.target.classList && ev.target.classList.contains('f-current')){
      var entry = ev.target.closest('.entry');
      var endField = entry.querySelector('.f-end');
      endField.disabled = ev.target.checked;
      if(ev.target.checked) endField.value = '';
    }
  });

  // ---- live re-render ----
  document.getElementById('resumeForm').addEventListener('input', render);
  document.getElementById('resumeForm').addEventListener('change', render);
  document.getElementById('resumeForm').addEventListener('submit', function(ev){ ev.preventDefault(); });

  // ---- mobile edit/preview toggle ----
  var toggleBtns = document.querySelectorAll('.toggle-btn');
  toggleBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      toggleBtns.forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      var view = btn.dataset.view;
      document.getElementById('paneEdit').classList.toggle('hidden', view !== 'edit');
      document.getElementById('panePreview').classList.toggle('active', view === 'preview');
    });
  });

  // ---- PDF download ----
  document.getElementById('downloadBtn').addEventListener('click', async function(){
    var btn = document.getElementById('downloadBtn');
    var original = btn.textContent;
    btn.textContent = 'Preparing…';
    btn.disabled = true;

    var sheet = document.getElementById('sheet');
    var prevTransform = sheet.style.transform;

    try{
      if(typeof html2canvas !== 'function' || !window.jspdf || !window.jspdf.jsPDF){
        throw new Error('PDF engine did not load.');
      }
      if(document.fonts && document.fonts.ready){
        await document.fonts.ready;
      }

      sheet.style.transform = 'none';
      var canvas = await html2canvas(sheet, {scale: 2, backgroundColor: '#FAF8F4', useCORS: true});
      sheet.style.transform = prevTransform;

      var imgData = canvas.toDataURL('image/png');
      var jsPDF = window.jspdf.jsPDF;
      var pdf = new jsPDF('p', 'mm', 'a4');
      var pageWidth = 210, pageHeight = 297;
      var imgWidth = pageWidth;
      var imgHeight = canvas.height * imgWidth / canvas.width;
      var heightLeft = imgHeight, position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      while(heightLeft > 0){
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      var name = (val('p-name') || 'resume').replace(/\s+/g, '_');
      pdf.save(name + '_resume.pdf');
    } catch(err){
      console.error(err);
      sheet.style.transform = prevTransform;
      alert('Could not generate the PDF. Check your internet connection and try again — the PDF engine loads from a CDN.');
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });

  // ---- seed with one empty experience + education entry, then render ----
  addEntry('expEntries', 'expTemplate');
  addEntry('eduEntries', 'eduTemplate');
  render();
})();
