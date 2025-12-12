/**
 * Export results to PDF - Professional IEC 60949 Template Format
 * This function generates a PDF matching the professional template format exactly
 * @param {object} existingDoc - Optional existing jsPDF document to append to
 * @param {object} dataToUse - Optional data to use instead of currentCalculationData
 * @param {boolean} autoSave - Whether to automatically save the PDF (default: true)
 * @param {object} sheathDataForCombined - Optional sheath data to use for filling conductor report in combined PDF
 * @returns {object} The jsPDF document object
 */
async function exportToPDF_New(existingDoc = null, dataToUse = null, autoSave = true, sheathDataForCombined = null) {
    const data = dataToUse || currentCalculationData;
    
    if (!data) {
        alert('No calculation data available to export.');
        return null;
    }
    
    try {
        const { jsPDF } = window.jspdf;
        if (!jsPDF) {
            alert('jsPDF library not loaded. Please refresh the page.');
            return null;
        }
        const doc = existingDoc || new jsPDF();
        
        // Validate required data
        if (!data.inputParams) {
            alert('Invalid calculation data: missing input parameters');
            console.error('Missing inputParams in data:', data);
            return;
        }
        if (!data.adiabaticResults) {
            alert('Invalid calculation data: missing adiabatic results');
            console.error('Missing adiabaticResults in data:', data);
            return;
        }

        const margin = 12;
        const pageH = doc.internal.pageSize.getHeight();
        const pageW = doc.internal.pageSize.getWidth();
        const usableW = pageW - margin * 2;
        let yPos = margin;
        
        const isConductor = data.inputParams.materialType === 'conductor';
        
        // Helper functions
        const checkNewPage = (space = 15) => {
            if (yPos + space > pageH - margin) {
                doc.addPage();
                yPos = margin;
            }
        };
        
        const addBorderedTitle = (text) => {
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.8);
            doc.rect(margin, yPos, usableW, 10, 'S');
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.text(text, pageW / 2, yPos + 6.5, { align: 'center' });
            yPos += 11;
        };
        
        const addCableSizeRow = (text) => {
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.5);
            const col1Width = usableW * 0.6;
            const col2Width = usableW * 0.2;
            const col3Width = usableW * 0.2;
            doc.rect(margin, yPos, col1Width, 7, 'S');
            doc.rect(margin + col1Width, yPos, col2Width, 7, 'FD');
            doc.setFillColor(255, 255, 0);
            doc.rect(margin + col1Width, yPos, col2Width, 7, 'F');
            doc.rect(margin + col1Width, yPos, col2Width, 7, 'S');
            doc.rect(margin + col1Width + col2Width, yPos, col3Width, 7, 'S');
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text(text, margin + 2, yPos + 4.5);
            yPos += 8;
        };
        
        const addYellowHeader = (material, type) => {
            const col1Width = usableW * 0.6;
            const col2Width = usableW * 0.2;
            const col3Width = usableW * 0.2;
            doc.setFillColor(255, 255, 0);
            doc.rect(margin + col1Width, yPos - 8, col2Width, 7, 'F');
            doc.rect(margin + col1Width, yPos - 8, col2Width, 7, 'S');
            doc.rect(margin + col1Width + col2Width, yPos - 8, col3Width, 7, 'S');
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(material, margin + col1Width + col2Width / 2, yPos - 3.5, { align: 'center' });
            doc.text(type, margin + col1Width + col2Width + col3Width / 2, yPos - 3.5, { align: 'center' });
        };
        
        const addDataRow = (label, value, opts = {}) => {
            checkNewPage(12);
            const fontFamily = opts.fontFamily || 'helvetica';
            const fontStyle = opts.fontStyle || 'normal';
            const maxLabelWidth = opts.maxLabelWidth !== undefined ? opts.maxLabelWidth : 105;
            const lineHeight = opts.lineHeight || 5;
            doc.setFontSize(9);
            doc.setFont(fontFamily, fontStyle);
            doc.setTextColor(0, 0, 0);

            if (typeof doc.setCharSpace === 'function') {
                doc.setCharSpace(0);
            }

            // If maxLabelWidth is 0, render without maxWidth to avoid justification
            if (maxLabelWidth === 0) {
                const lines = doc.splitTextToSize(label, 105);
                lines.forEach((line, index) => {
                    doc.text(line, margin + 2, yPos + (index * lineHeight));
                });
                const labelHeight = lines.length * lineHeight;
                doc.text('=', margin + 115, yPos + labelHeight - 5);
                doc.text(String(value), margin + 125, yPos + labelHeight - 5);
                yPos += Math.max(labelHeight + 2, 7);
            } else {
                // Render label with maxWidth
                const labelOpts = { maxWidth: maxLabelWidth, lineHeightFactor: (lineHeight / 5) };
                doc.text(label, margin + 2, yPos, labelOpts);

                // Measure height for alignment
                let dims;
                try {
                    dims = doc.getTextDimensions(label, labelOpts);
                } catch (_) {
                    const fallbackLines = doc.splitTextToSize(label, maxLabelWidth);
                    dims = { h: fallbackLines.length * lineHeight };
                }
                const labelHeight = Math.max(dims.h || lineHeight, lineHeight);

                doc.text('=', margin + 115, yPos + labelHeight - 5);
                doc.text(String(value), margin + 125, yPos + labelHeight - 5);
                yPos += Math.max(labelHeight + 2, 7);
            }
        };

        // Special function for thickness row with NO maxWidth to avoid spacing issues
        const addThicknessRow = (materialName, thicknessValue) => {
            checkNewPage(12);
            const fontFamily = 'helvetica';
            const fontStyle = 'normal';
            const maxLabelWidth = 105;
            const lineHeight = 5;
            doc.setFontSize(9);
            doc.setFont(fontFamily, fontStyle);
            doc.setTextColor(0, 0, 0);

            // Use the same rendering approach as addDataRow but with explicit options
            const label = `Thickness of ${materialName} Sheath (Min.), t (\u03B4) (As per Appendix-I Taihan Data Sheet)`;
            const labelOpts = { maxWidth: maxLabelWidth, lineHeightFactor: (lineHeight / 5) };
            if (typeof doc.setCharSpace === 'function') {
                doc.setCharSpace(0);
            }
            doc.text(label, margin + 2, yPos, labelOpts);

            // Measure height for alignment
            let dims;
            try {
                dims = doc.getTextDimensions(label, labelOpts);
            } catch (_) {
                const fallbackLines = doc.splitTextToSize(label, maxLabelWidth);
                dims = { h: fallbackLines.length * lineHeight };
            }
            const labelHeight = Math.max(dims.h || lineHeight, lineHeight);

            doc.text('=', margin + 115, yPos + labelHeight - 5);
            doc.text(String(thicknessValue), margin + 125, yPos + labelHeight - 5);
            yPos += Math.max(labelHeight + 2, 7);
        };

        const addWhereSimpleRow = (labelChar, description, value) => {
            checkNewPage(12);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            const maxDescWidth = 98;
            const lines = doc.splitTextToSize(description, maxDescWidth);
            doc.text(labelChar, margin + 2, yPos);
            if (lines.length > 0) {
                doc.text(lines[0], margin + 14, yPos);
                for (let i = 1; i < lines.length; i++) {
                    doc.text(lines[i], margin + 14, yPos + (i * 4.5));
                }
            }
            doc.text('=', margin + 115, yPos);
            doc.text(String(value), margin + 125, yPos);
            const blockHeight = Math.max(lines.length - 1, 0) * 4.5;
            yPos += (blockHeight + 6);
        };
        const addWhereGreekRow = (symbolChar, subscriptChar, description, value) => {
            checkNewPage(12);
            doc.setFontSize(9);
            doc.setTextColor(0, 0, 0);
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            doc.setFont('symbol', 'normal');
            doc.text(symbolChar, margin + 2, yPos);
            if (subscriptChar) {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(7);
                doc.text(subscriptChar, margin + 6, yPos + 2);
            }
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            const maxDescWidth = 98;
            const lines = doc.splitTextToSize(description, maxDescWidth);
            if (lines.length > 0) {
                doc.text(lines[0], margin + 14, yPos);
                for (let i = 1; i < lines.length; i++) {
                    doc.text(lines[i], margin + 14, yPos + (i * 4.5));
                }
            }
            doc.text('=', margin + 115, yPos);
            doc.text(String(value), margin + 125, yPos);
            const blockHeight = Math.max(lines.length - 1, 0) * 4.5;
            yPos += (blockHeight + 6);
        };
        
        const addSectionTitle = (text) => {
            checkNewPage(10);
            yPos += 2; // Add space before section title
            doc.setFontSize(10);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(text, margin, yPos);
            yPos += 8;
        };
        
        const addFormula = (eqNum) => {
            checkNewPage(25);
            const formulaY = yPos + 6;
            const formulaX = margin + 30;
            
            doc.setTextColor(0, 0, 0);
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            
            // I²ₐᴅt = K²S² ln((θf + β)/(θi + β))
            // All formula in helvetica font
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(14);
            doc.text('I', formulaX, formulaY);
            
            // Superscript 2 for I
            doc.setFontSize(9);
            doc.text('2', formulaX + 3, formulaY - 3);
            
            // Subscript AD
            doc.setFontSize(10);
            doc.text('AD', formulaX + 4, formulaY + 2);
            
            // t = K²S²
            doc.setFontSize(14);
            doc.text('t = K', formulaX + 13, formulaY);
            doc.setFontSize(9);
            doc.text('2', formulaX + 24, formulaY - 3);
            doc.setFontSize(14);
            doc.text('S', formulaX + 27, formulaY);
            doc.setFontSize(9);
            doc.text('2', formulaX + 32, formulaY - 3);
            
            // ln
            doc.setFontSize(14);
            doc.text('ln', formulaX + 36, formulaY);
            
            // Opening parenthesis for ln (large, spanning both numerator and denominator)
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(28);
            doc.text('(', formulaX + 44, formulaY + 3);
            
            // Fraction - Greek letters theta and beta using Symbol font
            doc.setFont('symbol', 'normal');
            doc.setFontSize(14);
            
            // Numerator: θf + β
            doc.text('q', formulaX + 51, formulaY - 4); // theta in Symbol font
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.text('f', formulaX + 57, formulaY - 3);
            doc.setFontSize(14);
            doc.text('+', formulaX + 60, formulaY - 4);
            doc.setFont('symbol', 'normal');
            doc.text('b', formulaX + 65, formulaY - 4); // beta in Symbol font
            
            // Fraction line (thinner)
            doc.setLineWidth(0.3);
            doc.line(formulaX + 51, formulaY + 2, formulaX + 70, formulaY + 2);
            
            // Denominator: θi + β
            doc.setFont('symbol', 'normal');
            doc.setFontSize(14);
            doc.text('q', formulaX + 51, formulaY + 10); // theta in Symbol font
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.text('i', formulaX + 57, formulaY + 11);
            doc.setFontSize(14);
            doc.text('+', formulaX + 60, formulaY + 10);
            doc.setFont('symbol', 'normal');
            doc.text('b', formulaX + 65, formulaY + 10); // beta in Symbol font
            
            // Closing parenthesis for ln (large, spanning both numerator and denominator)
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(28);
            doc.text(')', formulaX + 72, formulaY + 3);
            
            // Blue arrow
            const arrowX = pageW - margin - 45;
            const arrowY = formulaY;
            drawArrow(arrowX, arrowY);
            
            // Eq number
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text(`Eq. ${eqNum}`, arrowX + 18, arrowY + 1);
            
            yPos += 20;
        };
        
        const addNote = (text) => {
            checkNewPage(12);
            yPos += 1; // Add space before note
            doc.setFontSize(8);
            doc.setFont('helvetica', 'italic');
            doc.setTextColor(0, 0, 0);
            const wrapped = doc.splitTextToSize(text, usableW - 4);
            wrapped.forEach(line => {
                doc.text(line, margin + 2, yPos);
                yPos += 4;
            });
            doc.setFont('helvetica', 'normal');
            yPos += 3;
        };
        
        const drawArrow = (x, y) => {
            // Draw a block arrow pointing right
            doc.setFillColor(70, 130, 180);
            doc.setDrawColor(70, 130, 180);
            
            // Arrow body (rectangle)
            doc.rect(x, y - 1.5, 10, 3, 'F');
            
            // Arrow head (triangle)
            doc.triangle(x + 10, y - 3, x + 10, y + 3, x + 15, y, 'F');
        };

        // Extract data
        const materialName = data.materialName || 'Aluminium';
        let conductorMaterial = data.inputParams.conductorType || 'Aluminum';
        // Capitalize conductor material - ensure first letter is always capital
        if (typeof conductorMaterial === 'string') {
            conductorMaterial = conductorMaterial.charAt(0).toUpperCase() + conductorMaterial.slice(1).toLowerCase();
        }
        
        // Get proper sheath material name
        let sheathMaterialDisplay = materialName;
        if (data.inputParams.sheathType) {
            const sheathType = data.inputParams.sheathType;
            if (sheathType === 'sheathAluminum') sheathMaterialDisplay = 'Aluminium';
            else if (sheathType === 'sheathLead') sheathMaterialDisplay = 'Lead or Lead Alloy';
            else if (sheathType === 'sheathSteel') sheathMaterialDisplay = 'Steel';
            else if (sheathType === 'sheathBronze') sheathMaterialDisplay = 'Bronze';
            else sheathMaterialDisplay = sheathType;
        }
        
        const insulationMaterial = data.inputParams.insulationType || data.inputParams.mediaSide2Material || 'XLPE';
        const outerSheathMaterial = data.inputParams.outerSheathType || data.inputParams.mediaSide3Material || 'PE';
        const voltage = data.inputParams.voltage || 132;
        const area = data.inputParams.area || data.adiabaticResults.S_AD;
        // Get current - read from summary section which has the actual input value
        let current = 40; // default
        
        // Try to get from summary first (this has the actual input/calculated values)
        if (data.summary && data.summary["Adiabatic Current (I_AD)"]) {
            const summaryCurrentStr = data.summary["Adiabatic Current (I_AD)"];
            // Extract number from string like "31.50 kA"
            const match = summaryCurrentStr.match(/[\d.]+/);
            if (match) {
                current = parseFloat(match[0]).toFixed(1);
            }
        } else if (data.summary && data.summary["Permissible Current (I_perm)"]) {
            const summaryCurrentStr = data.summary["Permissible Current (I_perm)"];
            const match = summaryCurrentStr.match(/[\d.]+/);
            if (match) {
                current = parseFloat(match[0]).toFixed(1);
            }
        } else if (data.inputParams?.current) {
            const currentValue = parseFloat(data.inputParams.current);
            if (currentValue > 100) {
                current = (currentValue / 1000).toFixed(1);
            } else {
                current = currentValue.toFixed(1);
            }
        } else if (data.inputParams?.nonAdiabaticOnlyCurrent) {
            const currentValue = parseFloat(data.inputParams.nonAdiabaticOnlyCurrent);
            if (currentValue > 100) {
                current = (currentValue / 1000).toFixed(1);
            } else {
                current = currentValue.toFixed(1);
            }
        }
        console.log('PDF Export - Final current value:', current);
        const time = data.inputParams.time || 1;
        
        // Title text
        const titleText = isConductor 
            ? 'SHORT CIRCUIT CURRENT CALCULATION FOR CONDUCTOR AS PER IEC 60949'
            : `SHORT CIRCUIT CURRENT CALCULATION FOR THE ${sheathMaterialDisplay.toUpperCase()} SHEATH AS PER IEC 60949`;
        
        // Define calculation variables (needed for both conductor and sheath)
        const theta_i = data.inputParams.initialTemp || (isConductor ? 90 : 80);
        const theta_f = data.inputParams.finalTemp || 250;
        const K = data.materialConstants?.K || 148;
        const beta = data.materialConstants?.beta || 228;
        const S = isConductor ? area : (data.adiabaticResults?.S_AD || area || 507);
        const I_AD = ((data.adiabaticResults?.I_AD || 0) / 1000).toFixed(3);
        
        // For conductor, generate page 1. For sheath, skip to page 2 content
        if (isConductor) {
            // PAGE 1: Main Calculation for Conductor
            addBorderedTitle(titleText);
        
        yPos += 1; // Add small space after title
        
        // Cable size header with yellow columns
        const cableSize = `Cable Size : ${voltage}kV, 1C x ${area.toFixed(2)}mm²`;
        addCableSizeRow(cableSize);
        addYellowHeader(conductorMaterial, 'Conductor');
        
        yPos += 3;
        
        // Input parameters (table: show calculated values or '-')
        const voltageDisplayConductor = (data.inputParams && data.inputParams.voltage != null)
            ? `${data.inputParams.voltage} kV`
            : '-';
        addDataRow('Voltage Grade (kV)', voltageDisplayConductor);
        const areaDisplayConductor = (area != null)
            ? `${parseFloat(area).toFixed(2)} mm²`
            : '-';
        addDataRow('Conductor Cross Sectional Area (sqmm)', areaDisplayConductor);
        const conductorMaterialDisplay = (data.inputParams && data.inputParams.conductorType)
            ? (conductorMaterial)
            : '-';
        addDataRow('Conductor material', conductorMaterialDisplay);
        if (!isConductor) {
            addDataRow('Sheath material', sheathMaterialDisplay);
        }
        // For combined PDF, use sheath data if available; otherwise use conductor data or hyphen
        const insulationDisplayConductor = sheathDataForCombined?.inputParams?.insulationType
            || sheathDataForCombined?.inputParams?.mediaSide2Material
            || data.inputParams?.insulationType
            || data.inputParams?.mediaSide2Material
            || '-';
        addDataRow('Insulation material', insulationDisplayConductor);
        const outerSheathDisplayConductor = sheathDataForCombined?.inputParams?.outerSheathType
            || sheathDataForCombined?.inputParams?.mediaSide3Material
            || data.inputParams?.outerSheathType
            || data.inputParams?.mediaSide3Material
            || '-';
        addDataRow('Type of Outer Sheath', outerSheathDisplayConductor);
        
        if (!isConductor) {
            yPos += 2;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('Calculation of Sheath Cross Section area (S)', margin + 2, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 5;
            
            const delta = data.inputParams.delta || data.nonAdiabaticResults?.delta || 1.5;
            const innerDia = data.inputParams.innerDiameter || 106.10;
            const outerDia = data.inputParams.outerDiameter || 109.10;
            const sheathArea = data.adiabaticResults.S_AD || 507.05;
            
            // Get sheath material name dynamically
            const sheathMaterialName = data.inputParams.materialName || 'Sheath';
            
            // Calculate thickness from diameters: δ = (outer - inner) / 2
            const calculatedThickness = (outerDia - innerDia) / 2;
            
            addDataRow(`Thickness of ${sheathMaterialName} Sheath (Min.), t(\u03B4) (As per Appendix-I Taihan Data Sheet)`, `${calculatedThickness.toFixed(2)} mm`);
            addDataRow(`Diameter before ${sheathMaterialName} sheath, d1`, `${parseFloat(innerDia).toFixed(2)} mm`);
            addDataRow(`Diameter after ${sheathMaterialName} sheath, d2`, `${parseFloat(outerDia).toFixed(2)} mm`);
            addDataRow('Geometrical cross sectional area of current carrying component i.e. Sheath Cross Section area (S)', `${parseFloat(sheathArea).toFixed(2)} mm²`);
        }
        
        addDataRow(`Required SCC rating through ${isConductor ? 'Conductor' : 'Sheath'}`, `${current} kA`);
        addDataRow('Duration of short circuit (t)', `${time} Second`);
        
        yPos += 3;
        
        // Add note for conductor
        if (isConductor) {
            addNote('Note: As per IEC 60949, only adiabatic method is used to calculate short circuit current as, for the conductors with the ratio of short circuit duration to conductor cross-sectional area less than 0.1 s/mm², the improvement in short circuit current is negligible.');
        }
        
        yPos += 3;
        
        // Section 1: Adiabatic calculation
        addSectionTitle('1. Calculation of adiabatic short-circuit current as per Clause No. 3 of IEC 60949');
        
        addFormula('1');
        
        yPos += 4;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text('Where;', margin, yPos);
        yPos += 8;
        
        addWhereSimpleRow('t', 'Duration of short circuit (Sec.)', `${time} sec`);
        addWhereSimpleRow('S', 'Geometrical Cross sectional area of current carrying component', `${parseFloat(S).toFixed(2)} mm²`);
        addWhereGreekRow('q', 'i', 'Initial Temperature', `${theta_i.toFixed(1)} °C`);
        
        if (!isConductor) {
            addNote(`Note: Sheath initial temperature is considered as ${theta_i.toFixed(1)} °C`);
        }
        
        addWhereGreekRow('q', 'f', 'Final Temperature', `${theta_f.toFixed(1)} °C`);
        
        const materialDisplayName = isConductor ? conductorMaterial : sheathMaterialDisplay;
        const betaText = `Reciprocal of temperature coefficient of resistance of current carrying component i.e. ${isConductor ? 'Conductor' : 'Sheath'} material-${materialDisplayName} (As per Table I of IEC 60949)`;
        addWhereGreekRow('b', '', betaText, `${beta} K`);
        
        const kDesc = `Constant depending upon the material of current carrying component i.e. ${isConductor ? 'Conductor' : 'Sheath'} material-${materialDisplayName} (As per Table I of IEC 60949)`;
        checkNewPage(12);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text('K', margin + 2, yPos);
        const kLabelLines = doc.splitTextToSize(kDesc, 110);
        kLabelLines.forEach((line, index) => {
            doc.text(line, margin + 14, yPos + (index * 4.5));
        });
        const kLabelHeight = kLabelLines.length * 4.5;
        doc.text('=', margin + 115, yPos + kLabelHeight - 4.5);
        const kValueX = margin + 128;
        const kValueY = yPos + kLabelHeight - 4.5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(`${K} As½/mm²`, kValueX, kValueY);
        yPos += (kLabelHeight + 2);
        
        yPos += 6;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.text('As per above Eq. 1', margin, yPos);
        doc.setFont('helvetica', 'normal');
        yPos += 8;
        
            const I_AD = (data.adiabaticResults.I_AD / 1000).toFixed(3);
            
            // Show I_AD result for conductor
            checkNewPage(8);
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            doc.text('I', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('AD', margin + 5, yPos + 2);
            doc.setFontSize(9);
            doc.text('Short circuit current calculated on adiabatic basis', margin + 14, yPos);
            doc.text('=', margin + 115, yPos);
            doc.text(`${I_AD} kA for ${time} second`, margin + 125, yPos);
            yPos += 7;
        } // End of conductor page 1
        
        // For sheath, generate the PDF with new format
        if (!isConductor) {
            // PAGE 1 - New Sheath Format
            yPos = margin;
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            
            // Title
            addBorderedTitle(titleText);
            yPos += 1;
            
            // Cable Size Row with Yellow Header
            const cableSize = `Cable Size : ${voltage}kV, 1C x ${area.toFixed(2)}mm²`;
            addCableSizeRow(cableSize);
            addYellowHeader(sheathMaterialDisplay, 'Conductor');
            yPos += 3;
            
            // Input Parameters Section (table: show calculated values or '-')
            const voltageDisplaySheath = (data.inputParams && data.inputParams.voltage != null)
                ? `${data.inputParams.voltage} kV`
                : '-';
            addDataRow('Voltage Grade (kV)', voltageDisplaySheath);
            
            // Show conductor values if available, otherwise show hyphen
            const conductorAreaValue = data.conductorResults?.area 
                ? `${parseFloat(data.conductorResults.area).toFixed(2)} mm²` 
                : '-';
            const conductorMaterialValue = data.conductorResults?.material || '-';
            
            addDataRow('Conductor Cross Sectional Area (sqmm)', conductorAreaValue);
            addDataRow('Conductor material', conductorMaterialValue);
            const sheathType = data.inputParams?.sheathType;
            let sheathMaterialRow = '-';
            if (sheathType) {
                if (sheathType === 'sheathAluminum') sheathMaterialRow = 'Aluminium';
                else if (sheathType === 'sheathLead') sheathMaterialRow = 'Lead or Lead Alloy';
                else if (sheathType === 'sheathSteel') sheathMaterialRow = 'Steel';
                else if (sheathType === 'sheathBronze') sheathMaterialRow = 'Bronze';
                else sheathMaterialRow = sheathType;
            } else if (data.materialName) {
                sheathMaterialRow = data.materialName;
            }
            addDataRow('Sheath material', sheathMaterialRow);
            const insulationDisplaySheath = data.inputParams?.insulationType
                || data.inputParams?.mediaSide2Material
                || '-';
            addDataRow('Insulation material', insulationDisplaySheath);
            const outerSheathDisplaySheath = data.inputParams?.outerSheathType
                || data.inputParams?.mediaSide3Material
                || '-';
            addDataRow('Type of Outer Sheath', outerSheathDisplaySheath);
            
            // Calculation of Sheath Cross Section area
            yPos += 2;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'bold');
            doc.text('Calculation of Sheath Cross Section area (S)', margin + 2, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 5;
            
            const delta = data.inputParams.delta || data.nonAdiabaticResults?.delta || 1.5;
            const innerDia = data.inputParams.innerDiameter || 106.10;
            const outerDia = data.inputParams.outerDiameter || 109.10;
            const sheathArea = data.adiabaticResults.S_AD || 507.05;
            
            // Calculate thickness from diameters: δ = (outer - inner) / 2
            const calculatedThickness = (outerDia - innerDia) / 2;
            
            // Thickness line removed as requested
            addDataRow(`Diameter before ${sheathMaterialDisplay} sheath, d1 (As per Appendix-I Taihan Data Sheet)`, `${parseFloat(innerDia).toFixed(2)} mm`);
            addDataRow(`Diameter after ${sheathMaterialDisplay} sheath, d2 (As per Appendix-I Taihan Data Sheet)`, `${parseFloat(outerDia).toFixed(2)} mm`);
            addDataRow('Geometrical cross sectional area of current carrying component i.e. Sheath Cross Section area (S)', `${parseFloat(sheathArea).toFixed(2)} mm²`, { fontStyle: 'bold' });
            
            // Replace with actual calculated current value (adiabatic)
            const conductorSCC = (typeof data.adiabaticResults?.I_AD === 'number')
                ? `${(data.adiabaticResults.I_AD / 1000).toFixed(1)} kA`
                : '-';
            addDataRow('Required SCC rating through Conductor', conductorSCC);
            addDataRow('Duration of short circuit (t)', `${time} Second`);
            
            yPos += 3;
            
            // Section 1 reference
            addSectionTitle('1. Calculation of adiabatic short-circuit current as per Clause No. 3 of IEC 60949');
            
            addFormula('1');
            
            yPos += 4;
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            doc.text('Where;', margin, yPos);
            yPos += 8;
            
            addWhereSimpleRow('t', 'Duration of short circuit (Sec.)', `${time} sec`);
            addWhereSimpleRow('S', 'Geometrical Cross sectional area of current carrying component', `${parseFloat(S).toFixed(2)} mm²`);
            addWhereGreekRow('q', 'i', 'Initial Temperature', `${theta_i.toFixed(1)} °C`);
            
            addNote(`Note: Sheath initial temperature is considered as ${theta_i.toFixed(1)} °C`);
            
            addWhereGreekRow('q', 'f', 'Final Temperature', `${theta_f.toFixed(1)} °C`);
            
            const betaText2 = `Reciprocal of temperature coefficient of resistance of current carrying component i.e. Sheath material-${sheathMaterialDisplay} (As per Table I of IEC 60949)`;
            addWhereGreekRow('b', '', betaText2, `${beta} K`);
            
            const kDesc2 = `Constant depending upon the material of current carrying component i.e. Sheath material-${sheathMaterialDisplay} (As per Table I of IEC 60949)`;
            checkNewPage(12);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            doc.text('K', margin + 2, yPos);
            const kLabelLines2 = doc.splitTextToSize(kDesc2, 98);
            if (kLabelLines2.length > 0) {
                doc.text(kLabelLines2[0], margin + 14, yPos);
                for (let i = 1; i < kLabelLines2.length; i++) {
                    doc.text(kLabelLines2[i], margin + 14, yPos + (i * 4.5));
                }
            }
            doc.text('=', margin + 115, yPos);
            doc.text(`${K} As½/mm²`, margin + 125, yPos);
            const kLabelHeight2 = Math.max(kLabelLines2.length - 1, 0) * 4.5;
            yPos += (kLabelHeight2 + 6);
            
            yPos += 6;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.text('As per above Eq. 1', margin, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;
            
            // I_AD result
            checkNewPage(8);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            doc.text('I', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('AD', margin + 6, yPos + 1);
            doc.setFontSize(9);
            doc.text('Short circuit current calculated on adiabatic basis', margin + 14, yPos);
            doc.text('=', margin + 115, yPos);
            doc.text(`${I_AD} kA for ${time} second`, margin + 125, yPos);
            yPos += 10;
            
            // Only add non-adiabatic section if data exists
            if (data.nonAdiabaticResults) {
            // Now start Section 2
            addSectionTitle('2. Calculation of non-adiabatic short-circuit current as per Clause No. 2 of IEC 60949');
            
            // Formula I = ε × IAD (Eq. 2)
            checkNewPage(20);
            yPos += 5;
            const eq2Y = yPos;
            const eq2X = margin + 30;
            
            if (typeof doc.setCharSpace === 'function') { doc.setCharSpace(0); }
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('I', eq2X, eq2Y);
            doc.text('=', eq2X + 6, eq2Y);
            
            // Epsilon symbol
            doc.setFont('symbol', 'normal');
            doc.setFontSize(16);
            doc.text('e', eq2X + 13, eq2Y); // epsilon in symbol font
            
            // × I_AD
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(16);
            doc.text('×', eq2X + 18, eq2Y);
            doc.text('I', eq2X + 23, eq2Y);
            
            // Write AD as subscript - using smaller font and lower position
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            doc.text('AD', eq2X + 28, eq2Y + 4);
            
            // Blue arrow
            const arrowX2 = pageW - margin - 45;
            drawArrow(arrowX2, eq2Y);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text('Eq. 2', arrowX2 + 18, eq2Y + 1);
            
            yPos += 12;
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text('Where;', margin, yPos);
            yPos += 7;
            
            // Epsilon factor description
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('e', margin + 2, yPos); // epsilon
            doc.setFont('helvetica', 'bold');
            doc.text('Factor to allow for heat loss into adjacent component.', margin + 10, yPos);
            yPos += 6;
            
            doc.setFont('helvetica', 'bold');
            doc.text('As per Clause No. 6.1 of IEC 60949', margin, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 6;
            
            // Add page break here to start "The factor" on page 2
            doc.addPage();
            yPos = margin;
            
            const prefix = 'The factor ';
            doc.setFont('helvetica', 'normal');
            doc.text(prefix, margin, yPos);
            const px = margin + (doc.getTextWidth(prefix) || 60);
            doc.setFont('symbol', 'normal');
            doc.text('e', px, yPos);
            const ex = px + (doc.getTextWidth('e') || 4);
            doc.setFont('helvetica', 'normal');
            doc.text(' for sheath is determined from the following', ex, yPos);
            yPos += 10;
            
            // Formula for epsilon (Eq. 3) via MathJax
            checkNewPage(30);
            const eq3Y = yPos;
            const latex = '\\varepsilon=1+0.61M\\sqrt{t}-0.069(M\\sqrt{t})^2+0.0043(M\\sqrt{t})^3';
            const addMathFormula = async (latexStr, x, y, maxW) => {
                const holder = document.createElement('div');
                holder.style.position = 'absolute';
                holder.style.left = '-10000px';
                // Deleted - replaced with manual drawing below
                document.body.appendChild(holder);
                if (window.MathJax && MathJax.typesetPromise) {
                    await MathJax.typesetPromise([holder]);
                }
                const canvas = await html2canvas(holder, { backgroundColor: null, scale: 2 });
                const img = canvas.toDataURL('image/png');
                const props = doc.getImageProperties(img);
                const pdfW = Math.min(maxW, usableW - 20);
                const pdfH = pdfW * props.height / props.width;
                doc.addImage(img, 'PNG', x, y, pdfW, pdfH);
                document.body.removeChild(holder);
                return pdfH;
            };
            // Manual drawing of epsilon formula: ε = 1 + 0.61M√t - 0.069(M√t)² + 0.0043(M√t)³
            const eq3X = margin + 8;
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(12);
            let xPos = eq3X;
            
            // ε
            doc.setFont('symbol', 'normal');
            doc.text('e', xPos, eq3Y);
            xPos += 5;
            
            // = 1 + 0.61M√t
            doc.setFont('helvetica', 'normal');
            doc.text('=', xPos, eq3Y);
            xPos += 5;
            doc.text('1', xPos, eq3Y);
            xPos += 4;
            doc.text('+', xPos, eq3Y);
            xPos += 5;
            doc.text('0.61', xPos, eq3Y);
            xPos += 10;
            doc.text('M', xPos, eq3Y);
            xPos += 5;
            // √ symbol
            doc.setFont('symbol', 'normal');
            doc.setFontSize(16);
            doc.text('Ö', xPos, eq3Y);
            xPos += 4;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.text('t', xPos, eq3Y);
            xPos += 4;
            
            // - 0.069(M√t)²
            doc.text('-', xPos, eq3Y);
            xPos += 5;
            doc.text('0.069(', xPos, eq3Y);
            xPos += 16;
            doc.text('M', xPos, eq3Y);
            xPos += 5;
            doc.setFont('symbol', 'normal');
            doc.setFontSize(16);
            doc.text('Ö', xPos, eq3Y);
            xPos += 4;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.text('t', xPos, eq3Y);
            xPos += 3;
            doc.text(')', xPos, eq3Y);
            doc.setFontSize(8);
            doc.text('2', xPos + 1.5, eq3Y - 4);
            xPos += 6;
            
            // + 0.0043(M√t)³
            doc.setFontSize(12);
            doc.text('+', xPos, eq3Y);
            xPos += 5;
            doc.text('0.0043(', xPos, eq3Y);
            xPos += 20;
            doc.text('M', xPos, eq3Y);
            xPos += 5;
            doc.setFont('symbol', 'normal');
            doc.setFontSize(16);
            doc.text('Ö', xPos, eq3Y);
            xPos += 4;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.text('t', xPos, eq3Y);
            xPos += 3;
            doc.text(')', xPos, eq3Y);
            doc.setFontSize(8);
            doc.text('3', xPos + 1.5, eq3Y - 4);
            
            const arrowX3 = pageW - margin - 45;
            drawArrow(arrowX3, eq3Y);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.text('Eq. 3', arrowX3 + 18, eq3Y + 1);
            yPos += 20;
            // Move M factor onto current page when space allows; otherwise start a new page
            if (yPos + 95 > pageH - margin) {
                doc.addPage();
                yPos = margin;
                addBorderedTitle(titleText);
                yPos += 2;
            }
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text('the factor M is calculated as follows:', margin, yPos);
            yPos += 12;
            
            // Formula for M (Eq. 4) with proper mathematical notation
            const eq4Y = yPos;
            const eq4X = margin + 20;
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(14);
            doc.text('M', eq4X, eq4Y);
            doc.text('=', eq4X + 7, eq4Y);
            
            // Fraction: √(σ₂/ρ₂)+√(σ₃/ρ₃) / 2σ₁δ×10⁻³ F
            doc.setFontSize(11);
            // Numerator - First square root
            doc.setFont('symbol', 'normal');
            const sqrt4X = eq4X + 14;
            doc.text('Ö', sqrt4X, eq4Y - 4);
            doc.setFont('helvetica', 'normal');
            doc.text('(', eq4X + 17, eq4Y - 4);
            doc.setFont('symbol', 'normal');
            doc.text('s', eq4X + 19, eq4Y - 4);
            doc.setFontSize(7);
            doc.text('2', eq4X + 22.5, eq4Y - 3);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text('/', eq4X + 24.5, eq4Y - 4);
            doc.setFont('symbol', 'normal');
            doc.text('r', eq4X + 26.5, eq4Y - 4);
            doc.setFontSize(7);
            doc.text('2', eq4X + 29.5, eq4Y - 3);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text(')', eq4X + 31.5, eq4Y - 4);
            doc.text('+', eq4X + 33, eq4Y - 4);
            
            // Second square root
            doc.setFont('symbol', 'normal');
            doc.text('Ö', eq4X + 36, eq4Y - 4);
            doc.setFont('helvetica', 'normal');
            doc.text('(', eq4X + 39, eq4Y - 4);
            doc.setFont('symbol', 'normal');
            doc.text('s', eq4X + 41, eq4Y - 4);
            doc.setFontSize(7);
            doc.text('3', eq4X + 44.5, eq4Y - 3);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text('/', eq4X + 46.5, eq4Y - 4);
            doc.setFont('symbol', 'normal');
            doc.text('r', eq4X + 48.5, eq4Y - 4);
            doc.setFontSize(7);
            doc.text('3', eq4X + 51.5, eq4Y - 3);
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            doc.text(')', eq4X + 53.5, eq4Y - 4);
            
            // Fraction line
            doc.setLineWidth(0.5);
            doc.line(eq4X + 14, eq4Y + 1, eq4X + 56, eq4Y + 1);
            
            // Denominator
            doc.setFontSize(11);
            doc.text('2', eq4X + 20, eq4Y + 7);
            doc.setFont('symbol', 'normal');
            doc.text('s', eq4X + 23, eq4Y + 7);
            doc.setFontSize(7);
            doc.text('1', eq4X + 26.5, eq4Y + 8);
            doc.setFontSize(11);
            doc.setFont('symbol', 'normal');
            doc.text('d', eq4X + 28.5, eq4Y + 7);
            doc.setFont('helvetica', 'normal');
            doc.text('×10', eq4X + 31.5, eq4Y + 7);
            doc.setFontSize(7);
            doc.text('-3', eq4X + 39, eq4Y + 5);
            
            // F at the end
            doc.setFontSize(13);
            doc.setFont('helvetica', 'normal');
            doc.text('F', eq4X + 58, eq4Y);
            
            // Blue arrow for Eq. 4
            const arrowX4 = pageW - margin - 45;
            drawArrow(arrowX4, eq4Y);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(0, 0, 0);
            doc.text('Eq. 4', arrowX4 + 18, eq4Y + 1);
            
            yPos += 20;
            
            const sigma2 = data.inputParams.sigma2 || 2400000;
            const sigma3 = data.inputParams.sigma3 || 2400000;
            const sigma1 = data.inputParams.sigma1 || data.materialConstants.sigma1 || 2500000;
            const rho2 = data.inputParams.rho2 || 3.5;
            const rho3 = data.inputParams.rho3 || 3.5;
            const delta = data.inputParams.delta || data.nonAdiabaticResults.delta || 1.5;
            const F = data.inputParams.F || 0.7;
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            
            // Use proper formatting for Greek letters in labels with proper wrapping
            checkNewPage(12);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('s', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('2', margin + 7, yPos + 1);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const sigma2Label = 'Volumetric specific heat of media below the sheath as per table II of IEC-60949';
            const sigma2Lines = doc.splitTextToSize(sigma2Label, 95);
            sigma2Lines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 4));
            });
            const sigma2Height = sigma2Lines.length * 4;
            doc.text('=', margin + 115, yPos + sigma2Height - 4);
            doc.text(`${sigma2} J/K.m³`, margin + 125, yPos + sigma2Height - 4);
            yPos += Math.max(sigma2Height, 7);
            
            checkNewPage(12);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('s', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('3', margin + 7, yPos + 1);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const sigma3Label = 'Volumetric specific heat of media above the sheath as per table II of IEC-60949';
            const sigma3Lines = doc.splitTextToSize(sigma3Label, 95);
            sigma3Lines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 4));
            });
            const sigma3Height = sigma3Lines.length * 4;
            doc.text('=', margin + 115, yPos + sigma3Height - 4);
            doc.text(`${sigma3} J/K.m³`, margin + 125, yPos + sigma3Height - 4);
            yPos += Math.max(sigma3Height, 7);
            
            checkNewPage(10);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('s', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('1', margin + 7, yPos + 1);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text('Volumetric specific heat of sheath as per table I of IEC 60949', margin + 14, yPos);
            doc.text('=', margin + 115, yPos);
            doc.text(`${sigma1} J/K.m³`, margin + 125, yPos);
            yPos += 7;
            
            checkNewPage(12);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('r', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('2', margin + 7, yPos + 1);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const rho2Label = 'Thermal resistivity of media below the sheath as per table II of IEC 60949';
            const rho2Lines = doc.splitTextToSize(rho2Label, 95);
            rho2Lines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 4));
            });
            const rho2Height = rho2Lines.length * 4;
            doc.text('=', margin + 115, yPos + rho2Height - 4);
            doc.text(`${rho2} K.m/W`, margin + 125, yPos + rho2Height - 4);
            yPos += Math.max(rho2Height, 7);
            
            checkNewPage(12);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('r', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('3', margin + 7, yPos + 1);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const rho3Label = 'Thermal resistivity of media above the sheath as per table II of IEC 60949';
            const rho3Lines = doc.splitTextToSize(rho3Label, 95);
            rho3Lines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 4));
            });
            const rho3Height = rho3Lines.length * 4;
            doc.text('=', margin + 115, yPos + rho3Height - 4);
            doc.text(`${rho3} K.m/W`, margin + 125, yPos + rho3Height - 4);
            yPos += Math.max(rho3Height, 7);
            
            checkNewPage(10);
            doc.setFont('symbol', 'normal');
            doc.setFontSize(9);
            doc.text('d', margin + 2, yPos);
            doc.setFont('helvetica', 'normal');
            doc.text('Thickness of metallic sheath', margin + 14, yPos);
            doc.text('=', margin + 115, yPos);
            doc.text(`${parseFloat(delta).toFixed(2)} mm`, margin + 125, yPos);
            yPos += 7;
            
            checkNewPage(12);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.text('F', margin + 2, yPos);
            const fLabel = 'Factor to account for imperfect thermal contact between sheath and adjacent non metallic materials';
            const fLines = doc.splitTextToSize(fLabel, 95);
            fLines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 4));
            });
            const fHeight = fLines.length * 4;
            doc.text('=', margin + 115, yPos + fHeight - 4);
            doc.text(`${F}`, margin + 125, yPos + fHeight - 4);
            yPos += Math.max(fHeight, 7);
            
            yPos += 2;
            addNote('Note: It is as recommended that a value of F=0.7 be used except that when the metallic component is completely bonded on one side to the adjacent medium, a value of F=0.9 can be used.');
            
            yPos += 8;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.text('As per above Eq. 4', margin, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;
            
            const M = data.nonAdiabaticResults.M.toFixed(4);
            checkNewPage(8);
            doc.setFontSize(9);
            doc.text('The factor M', margin + 50, yPos);
            doc.text('=', margin + 115, yPos);
            doc.text(M, margin + 125, yPos);
            yPos += 8;
            
            doc.setFont('helvetica', 'bold');
            doc.text('As per above Eq. 3', margin, yPos);
            doc.setFont('helvetica', 'normal');
            yPos += 8;
            
            const epsilon = data.nonAdiabaticResults.epsilon.toFixed(4);
            checkNewPage(8);
            doc.setFontSize(9);
            doc.text('The factor', margin + 50, yPos);
            doc.setFont('symbol', 'normal');
            doc.text('e', margin + 75, yPos);
            doc.setFont('helvetica', 'normal');
            doc.text('=', margin + 115, yPos);
            doc.text(epsilon, margin + 125, yPos);
            yPos += 8;
            
            checkNewPage(15);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text('I', margin + 2, yPos);
            doc.setFontSize(7);
            doc.text('AD', margin + 6, yPos + 1);
            doc.setFontSize(9);
            const iadLabel = 'Short circuit current calculated on adiabatic basis (from above calculation)';
            const iadLines = doc.splitTextToSize(iadLabel, 100);
            iadLines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 5));
            });
            const iadHeight = iadLines.length * 5;
            doc.text('=', margin + 115, yPos + iadHeight - 5);
            doc.text(`${I_AD} kA for ${time} second`, margin + 125, yPos + iadHeight - 5);
            yPos += Math.max(iadHeight + 2, 10);
            
            const I_perm = (data.nonAdiabaticResults.I_perm / 1000).toFixed(3);
            checkNewPage(15);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9);
            doc.setTextColor(0, 0, 0);
            doc.text('I', margin + 2, yPos);
            const ipermLabel = 'Short circuit current calculated on non adiabatic basis as per above Eq. 2';
            const ipermLines = doc.splitTextToSize(ipermLabel, 100);
            ipermLines.forEach((line, i) => {
                doc.text(line, margin + 14, yPos + (i * 5));
            });
            const ipermHeight = ipermLines.length * 5;
            doc.text('=', margin + 115, yPos + ipermHeight - 5);
            doc.text(`${I_perm} kA for ${time} second`, margin + 125, yPos + ipermHeight - 5);
            yPos += Math.max(ipermHeight + 2, 10);
            doc.setFont('helvetica', 'normal');
            yPos += 8;
            
            yPos += 5;
            addSectionTitle('3. Conclusion');
            
            doc.setFontSize(9);
            const conclusionText = `From the calculation above, we can observe that short circuit rating of ${sheathMaterialDisplay.toLowerCase()} sheath of power cable meets the requirement, ${current} kA for ${time} second`;
            const wrapped = doc.splitTextToSize(conclusionText, usableW - 4);
            wrapped.forEach(line => {
                doc.text(line, margin, yPos);
                yPos += 4.5;
            });
            } else {
                // Conclusion for sheath without non-adiabatic
                yPos += 5;
                addSectionTitle('2. Conclusion');
                
                doc.setFontSize(9);
                const conclusionText = `From the calculation above, we can observe that short circuit rating of ${sheathMaterialDisplay.toLowerCase()} sheath of power cable on adiabatic basis meets the requirement, ${current} kA for ${time} second.`;
                const wrapped = doc.splitTextToSize(conclusionText, usableW - 4);
                wrapped.forEach(line => {
                    doc.text(line, margin, yPos);
                    yPos += 4.5;
                });
            }
        } else if (isConductor) {
            yPos += 5;
            addSectionTitle('2. Conclusion');
            
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const conclusionText = `From the calculation above, we can observe that short circuit rating of power cable on adiabatic basis meets the requirement, ${current} kA for ${time} second.`;
            const wrapped = doc.splitTextToSize(conclusionText, usableW - 4);
            wrapped.forEach(line => {
                doc.text(line, margin, yPos);
                yPos += 4.5;
            });
        }

        if (autoSave) {
            doc.save(`${isConductor ? 'conductor' : 'sheath'}_calculation_${new Date().getTime()}.pdf`);
        }
        
        return doc;
    } catch (e) {
        alert('Error generating PDF: ' + e.message + '\n\nCheck browser console for details.');
        console.error('PDF Export Error:', e);
        console.error('Calculation Data:', data);
        return null;
    }
}


/**
 * Export combined PDF with both conductor and sheath calculations in ONE file
 */
async function exportCombinedPDF() {
    if (!conductorCalculationData || !currentCalculationData) {
        alert('Both conductor and sheath calculations are required for combined PDF.');
        return;
    }
    
    // Check if we have both types of data
    const hasConductor = conductorCalculationData && conductorCalculationData.inputParams?.materialType === 'conductor';
    const hasSheath = currentCalculationData && currentCalculationData.inputParams?.materialType === 'sheath';
    
    if (!hasConductor || !hasSheath) {
        alert('Please complete both conductor and sheath calculations before exporting combined PDF.');
        return;
    }
    
    try {
        // PART 1: Generate Conductor Report (creates new doc)
        // Pass sheath data so conductor report can use insulation/outer sheath values
        const doc = await exportToPDF_New(null, conductorCalculationData, false, currentCalculationData);
        
        if (!doc) {
            alert('Failed to generate conductor report.');
            return;
        }
        
        // PART 2: Add new page and generate Sheath Report
        doc.addPage();
        
        // Generate sheath pages on the same document
        await exportToPDF_New(doc, currentCalculationData, false, null);
        
        // NOW save the combined PDF
        doc.save(`combined_conductor_sheath_${new Date().getTime()}.pdf`);
        
    } catch (e) {
        alert('Error generating combined PDF: ' + e.message);
        console.error('Combined PDF Export Error:', e);
    }
}

// Helper function to check if combined PDF popup should be shown
function checkAndShowCombinedPDFPopup() {
    const hasConductor = conductorCalculationData && conductorCalculationData.inputParams?.materialType === 'conductor';
    const hasSheath = currentCalculationData && currentCalculationData.inputParams?.materialType === 'sheath';
    
    if (hasConductor && hasSheath) {
        // Show popup modal
        const modal = document.getElementById('combinedPdfModal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }
}

// Function to close the combined PDF modal
function closeCombinedPdfModal() {
    const modal = document.getElementById('combinedPdfModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Function to download combined PDF from modal
function downloadCombinedPDF() {
    // Don't close the modal - keep it available for re-download
    exportCombinedPDF();
}

// Note: Call checkAndShowCombinedPDFPopup() after each calculation is completed


// Wrapper function for exportToPDF_New that also checks for combined PDF
function exportToPDF() {
    exportToPDF_New();
}

// Function to store calculation data and check for combined PDF
function storeCalculationData(data) {
    if (!data || !data.inputParams) return;
    
    const materialType = data.inputParams.materialType;
    
    if (materialType === 'conductor') {
        conductorCalculationData = data;
    } else if (materialType === 'sheath') {
        // For sheath, also update currentCalculationData
        currentCalculationData = data;
    }
    
    // Always update currentCalculationData with the latest calculation
    currentCalculationData = data;
    
    // Check if we should show the combined PDF popup
    checkAndShowCombinedPDFPopup();
}
