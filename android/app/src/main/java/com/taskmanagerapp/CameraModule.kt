package com.taskmanagerapp

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.MediaStore
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.facebook.react.bridge.*
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class CameraModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val CAMERA_PERMISSION_CODE = 2001
        private const val IMAGE_CAPTURE_CODE = 2002
        private const val AUTHORITY = "com.taskmanagerapp.fileprovider"
    }

    private var pendingPromise: Promise? = null
    private var currentPhotoFile: File? = null

    override fun getName(): String = "CameraModule"

    @ReactMethod
    fun openCamera(promise: Promise) {
        val activity = reactContext.currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "No activity available")
            return
        }
        val permission = Manifest.permission.CAMERA
        if (ContextCompat.checkSelfPermission(reactContext, permission)
            != PackageManager.PERMISSION_GRANTED
        ) {
            pendingPromise = promise
            ActivityCompat.requestPermissions(
                activity, arrayOf(permission), CAMERA_PERMISSION_CODE
            )
            return
        }
        launchCamera(activity, promise)
    }

    private fun launchCamera(activity: Activity, promise: Promise) {
        try {
            val photoFile = createImageFile()
            currentPhotoFile = photoFile
            pendingPromise = promise

            val photoUri: Uri = FileProvider.getUriForFile(
                reactContext, AUTHORITY, photoFile
            )

            val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
                putExtra(MediaStore.EXTRA_OUTPUT, photoUri)
                addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            }

            val listener = object : ActivityEventListener {
                override fun onActivityResult(
                    act: Activity,
                    requestCode: Int,
                    resultCode: Int,
                    data: Intent?
                ) {
                    if (requestCode != IMAGE_CAPTURE_CODE) return
                    reactContext.removeActivityEventListener(this)
                    val p = pendingPromise
                    val file = currentPhotoFile
                    pendingPromise = null
                    currentPhotoFile = null

                    if (resultCode == Activity.RESULT_OK && file != null && file.exists()) {
                        val result = WritableNativeMap().apply {
                            putString("uri", file.absolutePath)
                            putString("fileName", file.name)
                            putDouble("size", file.length().toDouble())
                        }
                        p?.resolve(result)
                    } else {
                        p?.resolve(null)
                    }
                }

                override fun onNewIntent(intent: Intent) {}
            }
            reactContext.addActivityEventListener(listener)
            activity.startActivityForResult(intent, IMAGE_CAPTURE_CODE)

        } catch (e: Exception) {
            pendingPromise = null
            promise.reject("CAMERA_ERROR", e.message ?: "Failed to launch camera")
        }
    }

    private fun createImageFile(): File {
        val timeStamp = SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(Date())
        val storageDir = File(reactContext.filesDir, "attachments").apply {
            if (!exists()) mkdirs()
        }
        return File(storageDir, "ATTACH_${timeStamp}.jpg")
    }

    fun handlePermissionResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        if (requestCode != CAMERA_PERMISSION_CODE) return
        val p = pendingPromise ?: return
        val activity = reactContext.currentActivity
        if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED && activity != null) {
            launchCamera(activity, p)
        } else {
            pendingPromise = null
            p.reject("PERMISSION_DENIED", "Camera permission denied")
        }
    }
}
