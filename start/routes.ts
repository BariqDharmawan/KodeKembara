import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  Route.get('symptoms', 'SymptomsController.index')

  Route.get('careers', 'CareersController.index')
  Route.get('careers/:id', 'CareersController.show')

  Route.get('educations', 'EducationsController.index')
  Route.get('educations/:id', 'EducationsController.show')

  Route.post('consultations', 'ConsultationsController.store').middleware('silentAuth')
  Route.get('consultations/:id', 'ConsultationsController.show')

  Route.group(() => {
    Route.post('register', 'AuthController.register')
    Route.post('login', 'AuthController.login')
  }).prefix('auth')

  Route.group(() => {
    Route.post('consultations/:id/save', 'ConsultationsController.save')
    Route.get('me/consultations', 'ConsultationsController.mine')
  }).middleware('auth')

  Route.group(() => {
    Route.post('symptoms', 'SymptomsController.store')
    Route.put('symptoms/:id', 'SymptomsController.update')
    Route.delete('symptoms/:id', 'SymptomsController.destroy')

    Route.post('careers', 'CareersController.store')
    Route.put('careers/:id', 'CareersController.update')
    Route.delete('careers/:id', 'CareersController.destroy')

    Route.get('rules', 'RulesController.index')
    Route.get('rules/:id', 'RulesController.show')
    Route.post('rules', 'RulesController.store')
    Route.put('rules/:id', 'RulesController.update')
    Route.delete('rules/:id', 'RulesController.destroy')

    Route.post('educations', 'EducationsController.store')
    Route.put('educations/:id', 'EducationsController.update')
    Route.delete('educations/:id', 'EducationsController.destroy')

    Route.get('consultations', 'ConsultationsController.index')
  }).middleware(['auth', 'isAdmin'])
}).prefix('v1')
