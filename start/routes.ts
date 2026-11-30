import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  Route.get('symptoms', 'SymptomsController.index')

  Route.post('consultations', 'ConsultationsController.store').middleware('silentAuth')
  Route.get('consultations/:id', 'ConsultationsController.show')

  Route.group(() => {
    Route.post('register', 'AuthController.register')
    Route.post('login', 'AuthController.login')
  }).prefix('auth')
}).prefix('v1')
