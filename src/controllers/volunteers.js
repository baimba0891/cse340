import { addVolunteer, removeVolunteer } from '../models/volunteers.js'

export async function processVolunteerForProject(req, res) {
  try {
    const projectId = req.params.id
    const userId = req.session.user.user_id
    await addVolunteer(userId, projectId)
    req.session.message = 'You are now volunteering for this project.'
    res.redirect(`/project/${projectId}`)
  } catch (error) {
    console.error('Error volunteering:', error)
    res.status(500).send('Error volunteering for project')
  }
}

export async function processRemoveVolunteering(req, res) {
  try {
    const projectId = req.params.id
    const userId = req.session.user.user_id
    await removeVolunteer(userId, projectId)
    req.session.message = 'You have been removed as a volunteer for this project.'
    if (req.query.from === 'dashboard') {
      return res.redirect('/dashboard')
    }
    res.redirect(`/project/${projectId}`)
  } catch (error) {
    console.error('Error removing volunteering:', error)
    res.status(500).send('Error removing volunteering')
  }
}