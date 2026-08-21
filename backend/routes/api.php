<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\InspecteurController;
use App\Http\Controllers\Api\ModeleDocumentController;
use App\Http\Controllers\Api\MissionController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrgController;
use App\Http\Controllers\Api\PassationController;
use App\Http\Controllers\Api\StructureController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::patch('/me', [AuthController::class, 'updateProfile']);
    Route::post('/me/password', [AuthController::class, 'updatePassword']);
    Route::get('/me/sessions', [AuthController::class, 'sessions']);
    Route::delete('/me/sessions/{tokenId}', [AuthController::class, 'revokeSession']);
    Route::get('/me/notification-preferences', [AuthController::class, 'notificationPreferences']);
    Route::put('/me/notification-preferences', [AuthController::class, 'updateNotificationPreferences']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/structures', [StructureController::class, 'index']);
    Route::get('/inspecteurs', [InspecteurController::class, 'index']);

    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::patch('/users/{user}', [UserController::class, 'update']);
    Route::post('/users/{user}/toggle-actif', [UserController::class, 'toggleActif']);

    Route::get('/modeles-documents', [ModeleDocumentController::class, 'index']);
    Route::post('/modeles-documents', [ModeleDocumentController::class, 'store']);
    Route::patch('/modeles-documents/{modele}', [ModeleDocumentController::class, 'update']);
    Route::delete('/modeles-documents/{modele}', [ModeleDocumentController::class, 'destroy']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications', [NotificationController::class, 'store']);
    Route::post('/notifications/{notification}/lue', [NotificationController::class, 'markRead']);
    Route::post('/notifications/lues', [NotificationController::class, 'markAllRead']);

    Route::get('/missions', [MissionController::class, 'index']);
    Route::post('/missions', [MissionController::class, 'store']);
    Route::patch('/missions/{mission:ref}', [MissionController::class, 'update']);
    Route::delete('/missions/{mission:ref}', [MissionController::class, 'destroy']);

    Route::get('/mission-dispatches', [MissionController::class, 'dispatches']);
    Route::post('/missions/{mission:ref}/courrier', [MissionController::class, 'storeCourrier']);

    Route::get('/mission-soumissions', [MissionController::class, 'soumissions']);
    Route::post('/missions/{mission:ref}/soumissions', [MissionController::class, 'storeSoumission']);
    Route::post('/mission-soumissions/{soumission}/transmettre', [MissionController::class, 'forwardSoumission']);

    Route::get('/mission-photos', [MissionController::class, 'photos']);
    Route::post('/missions/{mission:ref}/photos', [MissionController::class, 'storePhoto']);

    Route::get('/mission-notes', [MissionController::class, 'notes']);
    Route::post('/missions/{mission:ref}/notes', [MissionController::class, 'storeNote']);

    Route::get('/mission-rapports', [MissionController::class, 'rapports']);
    Route::put('/missions/{mission:ref}/rapport', [MissionController::class, 'saveRapport']);
    Route::post('/missions/{mission:ref}/rapport/soumettre', [MissionController::class, 'submitRapport']);
    Route::post('/missions/{mission:ref}/rapport/corrections', [MissionController::class, 'correctionRapport']);
    Route::post('/missions/{mission:ref}/rapport/signer', [MissionController::class, 'signerRapport']);

    Route::get('/structure-avis', [MissionController::class, 'avisList']);
    Route::put('/missions/{mission:ref}/avis', [MissionController::class, 'saveAvis']);
    Route::post('/missions/{mission:ref}/avis/envoyer', [MissionController::class, 'sendAvis']);
    Route::post('/missions/{mission:ref}/avis/archiver', [MissionController::class, 'archiveAvis']);

    Route::get('/prefet-notifications', [MissionController::class, 'prefetNotifications']);
    Route::post('/missions/{mission:ref}/notifier-prefet', [MissionController::class, 'notifyPrefet']);
    Route::post('/missions/{mission:ref}/prefet-avis', [MissionController::class, 'savePrefetAvis']);
    Route::post('/missions/{mission:ref}/prefet-avis/envoyer', [MissionController::class, 'sendPrefetAvis']);

    Route::get('/demandes', [OrgController::class, 'index']);
    Route::post('/demandes', [OrgController::class, 'store']);
    Route::delete('/demandes/{demande:ref}', [OrgController::class, 'destroy']);
    Route::post('/demandes/{demande:ref}/attribuer', [OrgController::class, 'attribuer']);
    Route::post('/demandes/{demande:ref}/mode', [OrgController::class, 'setMode']);

    Route::get('/org-planifications', [OrgController::class, 'plannings']);
    Route::put('/demandes/{demande:ref}/planification', [OrgController::class, 'savePlanning']);

    Route::get('/org-rencontres', [OrgController::class, 'meetingRecords']);
    Route::put('/demandes/{demande:ref}/rencontre', [OrgController::class, 'saveMeetingRecord']);
    Route::post('/demandes/{demande:ref}/rencontre/cloturer', [OrgController::class, 'closeMeeting']);

    Route::get('/org-rencontre-photos', [OrgController::class, 'meetingPhotos']);
    Route::post('/demandes/{demande:ref}/rencontre/photos', [OrgController::class, 'storeMeetingPhoto']);

    Route::get('/org-comptes-rendus', [OrgController::class, 'reports']);
    Route::put('/demandes/{demande:ref}/compte-rendu', [OrgController::class, 'saveReportDraft']);
    Route::post('/demandes/{demande:ref}/compte-rendu/soumettre', [OrgController::class, 'submitReportToIG']);
    Route::post('/demandes/{demande:ref}/compte-rendu/signer', [OrgController::class, 'signReport']);
    Route::post('/demandes/{demande:ref}/compte-rendu/transmettre', [OrgController::class, 'transmitReport']);

    Route::get('/passations', [PassationController::class, 'index']);
    Route::post('/passations', [PassationController::class, 'store']);
    Route::delete('/passations/{passation:ref}', [PassationController::class, 'destroy']);
    Route::post('/passations/{passation:ref}/traiter', [PassationController::class, 'traiter']);

    Route::get('/passation-preparations', [PassationController::class, 'preparations']);
    Route::put('/passations/{passation:ref}/preparation', [PassationController::class, 'savePreparation']);

    Route::get('/passation-programmations', [PassationController::class, 'programmations']);
    Route::put('/passations/{passation:ref}/programmation', [PassationController::class, 'saveProgrammation']);
    Route::post('/passations/{passation:ref}/programmation/notifier', [PassationController::class, 'sendProgrammationNote']);

    Route::get('/passation-realisations', [PassationController::class, 'realisations']);
    Route::put('/passations/{passation:ref}/realisation', [PassationController::class, 'saveRealisation']);
    Route::post('/passations/{passation:ref}/realisation/cloturer', [PassationController::class, 'closeRealisation']);

    Route::get('/passation-attachments', [PassationController::class, 'attachments']);
    Route::post('/passations/{passation:ref}/attachments', [PassationController::class, 'storeAttachment']);

    Route::get('/passation-pv', [PassationController::class, 'pvs']);
    Route::put('/passations/{passation:ref}/pv', [PassationController::class, 'savePVDraft']);
    Route::post('/passations/{passation:ref}/pv/soumettre', [PassationController::class, 'submitPVToIG']);
    Route::post('/passations/{passation:ref}/pv/signer', [PassationController::class, 'signPV']);
    Route::post('/passations/{passation:ref}/pv/transmettre', [PassationController::class, 'transmitPVToDircab']);
});
