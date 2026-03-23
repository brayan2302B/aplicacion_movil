package com.taskmanagerapp

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.view.View

class AvatarView(context: Context) : View(context) {

    private var name: String = ""
    private val backgroundPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.WHITE
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        textAlign = Paint.Align.CENTER
    }

    fun setName(newName: String) {
        name = newName
        backgroundPaint.color = generateColorFromName(newName)
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        val cx = width / 2f
        val cy = height / 2f
        val radius = minOf(cx, cy)

        // Draw circular background
        canvas.drawCircle(cx, cy, radius, backgroundPaint)

        // Draw initials
        val initials = extractInitials(name)
        textPaint.textSize = radius * 0.75f
        val textY = cy - (textPaint.descent() + textPaint.ascent()) / 2f
        canvas.drawText(initials, cx, textY, textPaint)
    }

    /**
     * Extracts at most 2 initials from a name string.
     * "Santiago Lopez" -> "SL", "John" -> "J", "" -> "?"
     */
    private fun extractInitials(input: String): String {
        val words = input.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
        return when {
            words.isEmpty() -> "?"
            words.size == 1 -> words[0].first().uppercaseChar().toString()
            else -> "${words[0].first().uppercaseChar()}${words[1].first().uppercaseChar()}"
        }
    }

    /**
     * Generates a deterministic, visually distinct HSL color from the name's hash.
     * The hue cycles through 360°, saturation is fixed at 65%, lightness at 45%.
     */
    private fun generateColorFromName(input: String): Int {
        val hash = input.fold(0) { acc, char -> acc * 31 + char.code }
        val hue = ((hash and 0x7FFFFFFF) % 360).toFloat()
        return Color.HSVToColor(floatArrayOf(hue, 0.65f, 0.55f))
    }
}
