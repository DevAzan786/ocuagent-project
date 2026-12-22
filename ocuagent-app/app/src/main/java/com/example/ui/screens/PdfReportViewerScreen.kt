package com.example.ui.screens

import android.graphics.Bitmap
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForwardIos
import androidx.compose.material.icons.filled.ArrowBackIosNew
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.BuildConfig
import com.example.data.PatientPortalClient
import com.example.data.PatientPortalState
import com.example.model.ScreenRoute
import com.example.ui.components.ClinicalScreenHeader
import com.example.ui.theme.CanvasSlate
import com.example.ui.theme.DeepTeal
import com.example.ui.theme.SurfacePure
import com.example.ui.theme.TextSlate500
import com.example.ui.theme.TextSlate700
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

@Composable
fun PdfReportViewerScreen(onNavigate: (ScreenRoute) -> Unit) {
    val context = LocalContext.current
    val report = PatientPortalState.currentReport
    val token = PatientPortalState.accessToken
    val mrn = PatientPortalState.mrn
    var pdfFile by remember { mutableStateOf<File?>(null) }
    var pageCount by remember { mutableIntStateOf(0) }
    var pageNumber by remember { mutableIntStateOf(0) }
    var bitmap by remember { mutableStateOf<Bitmap?>(null) }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var retryTick by remember { mutableIntStateOf(0) }

    LaunchedEffect(report?.id, token, mrn, retryTick) {
        pdfFile = null
        error = null
        if (report == null || token.isNullOrBlank() || mrn.isBlank()) {
            error = "No approved report is available to download."
        } else {
            loading = true
            try {
                val bytes = PatientPortalClient(BuildConfig.PATIENT_API_BASE_URL)
                    .downloadReportPdf(token, mrn, report.id)
                val downloaded = withContext(Dispatchers.IO) {
                    File.createTempFile("ocuagent-report-", ".pdf", context.cacheDir).apply { writeBytes(bytes) }
                }
                pdfFile = downloaded
                val count = withContext(Dispatchers.IO) {
                    val descriptor = ParcelFileDescriptor.open(downloaded, ParcelFileDescriptor.MODE_READ_ONLY)
                    PdfRenderer(descriptor).use { it.pageCount }
                }
                pageCount = count
                pageNumber = 0
            } catch (failure: Exception) {
                error = failure.message ?: "The approved report PDF could not be loaded."
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(pdfFile, pageNumber) {
        val file = pdfFile ?: return@LaunchedEffect
        try {
            val rendered = withContext(Dispatchers.IO) {
                val descriptor = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
                PdfRenderer(descriptor).use { renderer ->
                    renderer.openPage(pageNumber).use { page ->
                        val scale = minOf(1600f / page.width, 2200f / page.height, 2f).coerceAtLeast(0.5f)
                        Bitmap.createBitmap((page.width * scale).toInt(), (page.height * scale).toInt(), Bitmap.Config.ARGB_8888).also { image ->
                            page.render(image, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                        }
                    }
                }
            }
            bitmap?.recycle()
            bitmap = rendered
        } catch (failure: Exception) {
            error = failure.message ?: "The PDF page could not be rendered."
        }
    }

    DisposableEffect(pdfFile) {
        val current = pdfFile
        onDispose {
            bitmap?.recycle()
            current?.delete()
        }
    }

    Scaffold(
        containerColor = CanvasSlate,
        topBar = { ClinicalScreenHeader("Official report PDF", "Approved report version ${report?.version ?: ""}", onBack = { onNavigate(ScreenRoute.AI_REPORT) }) }
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Surface(color = SurfacePure, shape = MaterialTheme.shapes.large, modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    if (loading) CircularProgressIndicator(color = DeepTeal)
                    error?.let { Text(it, style = MaterialTheme.typography.bodyMedium, color = TextSlate700) }
                    if (bitmap != null) {
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.DownloadDone, null, tint = DeepTeal)
                            Text("Downloaded from your authenticated patient record", style = MaterialTheme.typography.bodySmall, color = TextSlate500)
                        }
                        Image(
                            bitmap = bitmap!!.asImageBitmap(),
                            contentDescription = "Approved clinical report, page ${pageNumber + 1}",
                            contentScale = ContentScale.FillWidth,
                            modifier = Modifier.fillMaxWidth().heightIn(min = 300.dp)
                        )
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            IconButton(onClick = { pageNumber = (pageNumber - 1).coerceAtLeast(0) }, enabled = pageNumber > 0) {
                                Icon(Icons.Filled.ArrowBackIosNew, "Previous page")
                            }
                            Text("Page ${pageNumber + 1} of $pageCount", fontWeight = FontWeight.SemiBold)
                            IconButton(onClick = { pageNumber = (pageNumber + 1).coerceAtMost(pageCount - 1) }, enabled = pageNumber + 1 < pageCount) {
                                Icon(Icons.AutoMirrored.Filled.ArrowForwardIos, "Next page")
                            }
                        }
                    }
                    if (report != null && pdfFile == null && !loading && error != null) {
                        Button(onClick = { retryTick++ }) { Text("Retry download") }
                    }
                }
            }
        }
    }
}
