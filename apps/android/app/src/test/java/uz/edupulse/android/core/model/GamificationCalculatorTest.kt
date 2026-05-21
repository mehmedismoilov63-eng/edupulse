package uz.edupulse.android.core.model

import org.junit.Assert.assertEquals
import org.junit.Test

class GamificationCalculatorTest {
    @Test
    fun `zero coins starts at bronze`() {
        val result = calculateLevel(0)

        assertEquals(1, result.current.level)
        assertEquals(100, result.coinsToNext)
    }

    @Test
    fun `three hundred coins reaches gold`() {
        val result = calculateLevel(300)

        assertEquals(3, result.current.level)
        assertEquals(300, result.coinsToNext)
    }

    @Test
    fun `legend is capped at full progress`() {
        val result = calculateLevel(2500)

        assertEquals(6, result.current.level)
        assertEquals(100f, result.progress)
        assertEquals(0, result.coinsToNext)
    }
}
