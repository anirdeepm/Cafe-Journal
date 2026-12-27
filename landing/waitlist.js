(() => {
  const dialog = document.querySelector('#waitlist')
  const form = dialog.querySelector('form')
  const email = form.elements.email
  const submit = form.querySelector('[type=submit]')
  const label = submit.lastElementChild
  const error = dialog.querySelector('#signup-error')
  const done = dialog.querySelector('.done')
  const preview = ['localhost','127.0.0.1','[::1]',''].includes(location.hostname)
  const triggers = document.querySelectorAll('[aria-controls="waitlist"]')
  dialog.querySelector('.preview').hidden = !preview
  for(const trigger of triggers){
    trigger.onclick = () => {
      dialog.showModal()
      if(form.hidden) done.focus()
      else email.focus()
    }
  }
  for(const button of dialog.querySelectorAll('.dismiss,.done')){
    button.onclick = () => dialog.close()
  }
  email.oninput = () => {
    error.textContent = ''
    email.removeAttribute('aria-invalid')
  }
  function invalid(){
    error.textContent = 'Enter a valid email address, like you@example.com.'
    email.setAttribute('aria-invalid','true')
    if(dialog.open) email.focus()
  }
  form.noValidate = true
  form.onsubmit = async e => {
    e.preventDefault()
    if(submit.disabled || form.hidden) return
    const address = email.value.trim()
    const local = address.split('@')[0]
    if(!email.validity.valid || address.length>254 || local.length>64 ||
       !address.split('@')[1]?.includes('.') || /^\.|\.@|\.\./.test(address)) return invalid()
    error.textContent = ''
    email.readOnly = submit.disabled = true
    label.textContent = 'Joining…'
    const controller = new AbortController()
    const timer = setTimeout(()=>controller.abort(),10000)
    try {
      const url = preview ? 'http://127.0.0.1:8124' : SUPABASE_URL
      const headers = {'Content-Type':'application/json'}
      if(!preview) headers.apikey = SUPABASE_KEY
      const response = await fetch(url+'/rest/v1/rpc/join_waitlist',{
        method:'POST',headers,body:JSON.stringify({p_email:address}),signal:controller.signal
      })
      const result = await response.json()
      if(!response.ok || result!==true){
        if(result?.code==='22023') return invalid()
        throw new Error('Signup unavailable')
      }
      form.reset()
      form.hidden = true
      dialog.querySelector('.preview').hidden = true
      dialog.querySelector('h2').textContent = preview ? 'Test signup saved' : 'You’re on the list!'
      dialog.querySelector('#signup-description').textContent = preview
        ? 'Saved in the local preview only. No launch email will be sent.'
        : 'We’ll email you when Cafe Time launches. See you at the café!'
      done.hidden = false
      if(dialog.open) done.focus()
    } catch {
      error.textContent = preview ? 'The local preview is unavailable. Please try again.' : 'We couldn’t confirm your signup. Please try again.'
    } finally {
      clearTimeout(timer)
      email.readOnly = submit.disabled = false
      label.textContent = 'Join the waitlist'
    }
  }
})()
