import { useEffect, useRef } from 'react';
import ltLogo from '../assets/lt-logo.jpeg';

function AutoFitText({ value, className = '', style = {}, maxSize = 6.5, minSize = 3.5, height }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontSize = maxSize + 'pt';
    let size = maxSize;
    while (el.scrollHeight > el.offsetHeight && size > minSize) {
      size -= 0.25;
      el.style.fontSize = size + 'pt';
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const heightStyle = height != null ? { height: height + 'px' } : {};
  return (
    <span ref={ref} className={className} style={{ display: 'block', whiteSpace: 'normal', wordBreak: 'break-word', overflow: 'hidden', ...heightStyle, ...style }}>
      {value || ' '}
    </span>
  );
}

function AF({ value, className = '', style = {}, maxSize = 6.5, minSize = 3.5 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontSize = maxSize + 'pt';
    let size = maxSize;
    while (el.scrollWidth > el.offsetWidth && size > minSize) {
      size -= 0.25;
      el.style.fontSize = size + 'pt';
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span ref={ref} className={className} style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', ...style }}>
      {value || <>&nbsp;</>}
    </span>
  );
}

function F({ label, value, className = '' }) {
  return (
    <span className={className} style={{ display: 'block', overflow: 'hidden' }}>
      <span className="lr-field-label">{label}</span>
      <AF value={value ? String(value) : ''} className="lr-field-value" maxSize={6.5} minSize={3.5} />
    </span>
  );
}

function LRSheet({ lr, copyLabel }) {
  const volCFT = lr.volumeCFT || (
    lr.volumeL && lr.volumeB && lr.volumeH
      ? (parseFloat(lr.volumeL) * parseFloat(lr.volumeB) * parseFloat(lr.volumeH) / 1728).toFixed(2)
      : ''
  );

  // Normalize invoices
  const invoices = (lr.invoices && lr.invoices.length > 0) ? lr.invoices : [{ ewayBillNo: '', invoiceNo: '', invoiceDate: '', invoiceAmount: '', packagingType: '', partNo: '', quantity: '', remarks: '' }];
  // Show rows that have at least one field, always show min 1 blank
  const visibleRows = invoices.filter(row => Object.values(row).some(v => v && String(v).trim()));
  const displayRows = visibleRows.length > 0 ? visibleRows : [invoices[0]];

  const totalAmount = displayRows.reduce((s, r) => s + (parseFloat(r.invoiceAmount) || 0), 0);
  const totalQty = displayRows.reduce((s, r) => s + (parseFloat(r.quantity) || 0), 0);

  const invoiceCols = [
    { key: 'ewayBillNo', label: 'E-way Bill No' },
    { key: 'invoiceNo', label: 'Invoice No.' },
    { key: 'invoiceDate', label: 'Inv. Date' },
    { key: 'invoiceAmount', label: 'Inv. Amount' },
    { key: 'packagingType', label: 'Pkg Type' },
    { key: 'partNo', label: 'Part No.' },
    { key: 'quantity', label: 'Qty' },
    { key: 'remarks', label: 'Remarks' },
  ];

  return (
    <div className="lr-print-sheet">
      {/* ── HEADER ── */}
      <table className="lr-table" style={{ marginBottom: 0 }}>
        <tbody>
          <tr>
            <td style={{ width: '28%', padding: '2px 4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 3, lineHeight: 1.1 }}>
                <img src={ltLogo} alt="" style={{ height: 16, width: 16, objectFit: 'contain' }} />
                <span style={{ fontSize: '10pt', fontWeight: 800, color: '#1a1a1a', letterSpacing: '-0.5px' }}>lets transport</span>
              </div>
              <div style={{ fontSize: '6pt', fontWeight: 700, color: '#222', lineHeight: 1.2 }}>
                Diptab Ventures Private Limited
              </div>
              <div style={{ fontSize: '4.5pt', color: '#555', marginTop: 1 }}>
                Sai Nagar Colony, Doddballapur Road No. 2, Bengaluru – 560048 &nbsp;|&nbsp; FSSAI: 10019064001695
              </div>
            </td>
            <td style={{ width: '13%', padding: 0, verticalAlign: 'top' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', height: '100%' }}>
                <tbody>
                  <tr>
                    <td style={{ border: 'none', borderBottom: '0.5px solid #000', padding: '1px 3px', height: '50%' }}>
                      <span className="lr-field-label" style={{ fontWeight: 700, color: '#000' }}>FROM</span>
                      <AF value={lr.from} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: 'none', padding: '1px 3px', height: '50%' }}>
                      <span className="lr-field-label" style={{ fontWeight: 700, color: '#000' }}>TO</span>
                      <AF value={lr.to} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td style={{ width: '14%', verticalAlign: 'middle', textAlign: 'center', padding: '2px 3px' }}>
              <span className="lr-field-label" style={{ display: 'block', textAlign: 'left', fontWeight: 700, color: '#000' }}>Vehicle No.</span>
              <AF value={lr.vehicleNumber} className="lr-field-value" style={{ fontSize: '7pt', letterSpacing: '0.5px' }} maxSize={7} minSize={4} />
            </td>
            <td style={{ width: '13%', textAlign: 'center', verticalAlign: 'middle', padding: '3px 2px', background: '#111' }}>
              <div style={{ fontSize: '6.5pt', fontWeight: 900, color: '#fff', letterSpacing: 1, lineHeight: 1.3, textTransform: 'uppercase' }}>
                {copyLabel || 'Lorry Copy'}
              </div>
            </td>
            <td style={{ width: '9%', maxWidth: '13mm', overflow: 'hidden', textAlign: 'center', padding: '2px 2px' }}>
              <div style={{ fontSize: '5.5pt', color: '#555', fontWeight: 600, marginBottom: 1 }}>LR No.</div>
              <div style={{ border: '1.5px solid #000', borderRadius: 2, padding: '1px 2px', background: '#f9f9f9' }}>
                <AF value={lr.lrNumber} className="lr-field-value"
                  style={{ fontWeight: 900, letterSpacing: 0.5, color: '#000', lineHeight: 1.2, textAlign: 'center' }}
                  maxSize={10} minSize={5} />
              </div>
              <div style={{ fontSize: '5.5pt', marginTop: 2, color: '#444' }}>
                <span style={{ fontWeight: 700, color: '#000' }}>Date: </span>{lr.date || '—'}
              </div>
            </td>
          </tr>
          <tr>
            <td colSpan={2} style={{ padding: 0 }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <tbody>
                  <tr style={{ height: 22 }}>
                    <td colSpan={3} style={{ border: 'none', borderBottom: '0.5px solid #000', padding: '2px 3px', verticalAlign: 'top', overflow: 'hidden' }}>
                      <span className="lr-field-label" style={{ fontWeight: 700, color: '#000' }}>Address of Issuing Office</span>
                      <AutoFitText value={lr.issuingOffice} className="lr-field-value" style={{ fontWeight: 600 }} height={11} />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: 'none', borderRight: '0.5px solid #000', padding: '1px 3px', width: '34%' }}>
                      <span className="lr-field-label">State</span>
                      <AF value={lr.issuingState} className="lr-field-value" />
                    </td>
                    <td style={{ border: 'none', borderRight: '0.5px solid #000', padding: '1px 3px', width: '40%' }}>
                      <span className="lr-field-label">GSTIN</span>
                      <AF value={lr.issuingGSTIN} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                    <td style={{ border: 'none', padding: '1px 3px', width: '26%' }}>
                      <span className="lr-field-label">Mobile</span>
                      <AF value={lr.issuingMobile} className="lr-field-value" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td colSpan={3} style={{ padding: 0 }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <tbody>
                  <tr style={{ height: 22 }}>
                    <td colSpan={3} style={{ border: 'none', borderBottom: '0.5px solid #000', padding: '2px 3px', verticalAlign: 'top', overflow: 'hidden' }}>
                      <span className="lr-field-label" style={{ fontWeight: 700, color: '#000' }}>Address of Delivery Office</span>
                      <AutoFitText value={lr.deliveryOffice} className="lr-field-value" style={{ fontWeight: 600 }} height={11} />
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: 'none', borderRight: '0.5px solid #000', padding: '1px 3px', width: '34%' }}>
                      <span className="lr-field-label">State</span>
                      <AF value={lr.deliveryState} className="lr-field-value" />
                    </td>
                    <td style={{ border: 'none', borderRight: '0.5px solid #000', padding: '1px 3px', width: '40%' }}>
                      <span className="lr-field-label">GSTIN</span>
                      <AF value={lr.deliveryGSTIN} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                    <td style={{ border: 'none', padding: '1px 3px', width: '26%' }}>
                      <span className="lr-field-label">Mobile</span>
                      <AF value={lr.deliveryMobile} className="lr-field-value" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ── BODY: 2-column layout ── */}
      <table className="lr-table" style={{ tableLayout: 'fixed' }}>
        <colgroup>
          <col style={{ width: '50%' }} />
          <col style={{ width: '50%' }} />
        </colgroup>
        <tbody>
          {/* Compact info row: Segment | Load Type | Risk | Booking Basis | GST Payable By */}
          <tr>
            <td colSpan={2} style={{ padding: '2px 3px', borderBottom: '0.5px solid #000' }}>
              <div style={{ display: 'flex', gap: 8, fontSize: '5.5pt', flexWrap: 'wrap' }}>
                <span>
                  <span style={{ fontWeight: 700 }}>Segment: </span>
                  <span>{lr.segment || '—'}</span>
                </span>
                <span style={{ color: '#ccc' }}>|</span>
                <span>
                  <span style={{ fontWeight: 700 }}>Load Type: </span>
                  <span>{lr.loadType || '—'}</span>
                </span>
                <span style={{ color: '#ccc' }}>|</span>
                <span>
                  <span style={{ fontWeight: 700 }}>Risk: </span>
                  {['CR','OR'].map(opt => (
                    <span key={opt} style={{ marginRight: 4 }}>
                      <span style={{ display: 'inline-block', width: 7, height: 7, border: '0.5px solid #555', marginRight: 1, background: lr.risk === opt ? '#000' : 'white', verticalAlign: 'middle' }} />
                      {opt}
                    </span>
                  ))}
                </span>
                <span style={{ color: '#ccc' }}>|</span>
                <span>
                  <span style={{ fontWeight: 700 }}>Booking Basis: </span>
                  {lr.bookingBasis === 'topay' && 'To Pay'}
                  {lr.bookingBasis === 'tbb' && `TBB at ${lr.tbbLocation || '—'}`}
                  {lr.bookingBasis === 'paid' && `Paid · MR: ${lr.mrNo || '—'} · ${lr.mrDate || ''}`}
                  {!lr.bookingBasis && '—'}
                </span>
                <span style={{ color: '#ccc' }}>|</span>
                <span>
                  <span style={{ fontWeight: 700 }}>GST Payable By: </span>
                  {['consignor','consignee','lt'].map((opt, i) => (
                    <span key={opt} style={{ marginRight: 4 }}>
                      <span style={{ display: 'inline-block', width: 7, height: 7, border: '0.5px solid #555', marginRight: 1, background: lr.gstPayableBy === opt ? '#000' : 'white', verticalAlign: 'middle' }} />
                      {['Consignor','Consignee','LT'][i]}
                    </span>
                  ))}
                </span>
              </div>
            </td>
          </tr>

          {/* Consignor / Consignee */}
          <tr>
            <td colSpan={2} style={{ padding: 0 }}>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '22%', background: '#222', color: '#fff', fontWeight: 700, fontSize: '5.5pt', padding: '1px 3px' }}></td>
                    <td style={{ width: '39%', background: '#222', color: '#fff', fontWeight: 700, textAlign: 'center', fontSize: '6pt', padding: '1px 3px' }}>CONSIGNOR</td>
                    <td style={{ width: '39%', background: '#222', color: '#fff', fontWeight: 700, textAlign: 'center', fontSize: '6pt', padding: '1px 3px' }}>CONSIGNEE</td>
                  </tr>
                  <tr style={{ height: 22 }}>
                    <td style={{ borderRight: '0.5px solid #000', padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', verticalAlign: 'middle' }}>Name &amp; Address</td>
                    <td style={{ borderRight: '0.5px solid #000', padding: '2px 3px', verticalAlign: 'top', overflow: 'hidden' }}>
                      <AF value={lr.consignorName} className="lr-field-value" style={{ fontWeight: 700 }} maxSize={6.5} minSize={4} />
                      <AutoFitText value={lr.consignorAddress} className="lr-field-value" style={{ fontWeight: 400 }} height={11} />
                    </td>
                    <td style={{ padding: '2px 3px', verticalAlign: 'top', overflow: 'hidden' }}>
                      <AF value={lr.consigneeName} className="lr-field-value" style={{ fontWeight: 700 }} maxSize={6.5} minSize={4} />
                      <AutoFitText value={lr.consigneeAddress} className="lr-field-value" style={{ fontWeight: 400 }} height={11} />
                    </td>
                  </tr>
                  <tr style={{ height: 13 }}>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', verticalAlign: 'middle' }}>State &amp; Pincode</td>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={`${lr.consignorState || ''}${lr.consignorPinCode ? ' – ' + lr.consignorPinCode : ''}`} className="lr-field-value" />
                    </td>
                    <td style={{ borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={`${lr.consigneeState || ''}${lr.consigneePinCode ? ' – ' + lr.consigneePinCode : ''}`} className="lr-field-value" />
                    </td>
                  </tr>
                  <tr style={{ height: 13 }}>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', verticalAlign: 'middle' }}>GSTIN</td>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={lr.consignorGSTIN} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                    <td style={{ borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={lr.consigneeGSTIN} className="lr-field-value" maxSize={6.5} minSize={4} />
                    </td>
                  </tr>
                  <tr style={{ height: 13 }}>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', verticalAlign: 'middle' }}>Phone &amp; Email</td>
                    <td style={{ borderRight: '0.5px solid #000', borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={lr.consignorPhone || lr.consignorMobile} className="lr-field-value" style={{ lineHeight: 1.2 }} />
                      <AF value={lr.consignorEmail} style={{ fontSize: '5pt', color: '#444' }} maxSize={5} minSize={3.5} />
                    </td>
                    <td style={{ borderTop: '0.5px solid #000', padding: '1px 3px', verticalAlign: 'middle' }}>
                      <AF value={lr.consigneePhone || lr.consigneeMobile} className="lr-field-value" style={{ lineHeight: 1.2 }} />
                      <AF value={lr.consigneeEmail} style={{ fontSize: '5pt', color: '#444' }} maxSize={5} minSize={3.5} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* Shipment row */}
          <tr>
            <td colSpan={2} style={{ padding: 0 }}>
              <table className="lr-table" style={{ width: '100%', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '5%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '13%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '10%' }} />
                </colgroup>
                <tbody>
                  <tr>
                    <td rowSpan={3} style={{ verticalAlign: 'middle', writingMode: 'vertical-rl', textAlign: 'center', fontSize: '5pt', fontWeight: 700, letterSpacing: 1, background: '#000', color: '#fff', transform: 'rotate(180deg)' }}>GOODS</td>
                    <td style={{ height: 13, verticalAlign: 'top' }}><F label="Pkgs" value={lr.pkgs} /></td>
                    <td style={{ verticalAlign: 'top' }}><F label="Packing" value={lr.packing} /></td>
                    <td style={{ verticalAlign: 'top' }}><F label="Private Mark" value={lr.privateMark} /></td>
                    <td rowSpan={2} style={{ verticalAlign: 'top' }}><F label={`Actual Wt. (${lr.wtUnit || 'MT'})`} value={lr.actualWt} /></td>
                    <td rowSpan={2} colSpan={2} style={{ verticalAlign: 'top' }}><F label={`Charged Wt. as Agreed (${lr.wtUnit || 'MT'})`} value={lr.chargedWt} /></td>
                    <td rowSpan={2} colSpan={2} style={{ verticalAlign: 'top' }}><F label="Vol. L×B×H=CFT" value={`${lr.volumeL||''}×${lr.volumeB||''}×${lr.volumeH||''}${volCFT ? '='+volCFT : ''}`} /></td>
                  </tr>
                  <tr>
                    <td style={{ height: 13, verticalAlign: 'top' }}><F label="Decl. Value" value={lr.declaredValue} /></td>
                    <td colSpan={2} style={{ verticalAlign: 'top' }}><F label="Description (Said to contain)" value={lr.description} /></td>
                  </tr>
                  <tr>
                    <td colSpan={2}><F label="Vehicle No." value={lr.vehicleNumber} /></td>
                    <td colSpan={3}><F label="Insurance Company" value={lr.insuranceCompany} /></td>
                    <td colSpan={2}><F label="Policy No." value={lr.policyNo} /></td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* Invoice table row */}
          <tr>
            <td colSpan={2} style={{ padding: 0 }}>
              <table className="lr-table" style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#222', color: '#fff' }}>
                    {invoiceCols.map(c => (
                      <th key={c.key} style={{ fontSize: '5pt', fontWeight: 700, padding: '1px 3px', textAlign: 'left', borderRight: '0.5px solid #555' }}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayRows.map((row, idx) => (
                    <tr key={idx}>
                      {invoiceCols.map(c => (
                        <td key={c.key} style={{ padding: '1px 3px', borderRight: '0.5px solid #ccc', borderBottom: '0.5px solid #ccc', verticalAlign: 'middle' }}>
                          <AF value={row[c.key] ? String(row[c.key]) : ''} maxSize={5.5} minSize={3.5} />
                        </td>
                      ))}
                    </tr>
                  ))}
                  {/* Totals row */}
                  <tr style={{ background: '#f0f0f0' }}>
                    <td colSpan={3} style={{ padding: '1px 3px', fontWeight: 700, fontSize: '5pt' }}>Totals</td>
                    <td style={{ padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', borderRight: '0.5px solid #ccc' }}>
                      <AF value={totalAmount ? totalAmount.toFixed(2) : ''} maxSize={5.5} minSize={3.5} />
                    </td>
                    <td colSpan={2} style={{ padding: '1px 3px', borderRight: '0.5px solid #ccc' }}></td>
                    <td style={{ padding: '1px 3px', fontWeight: 700, fontSize: '5.5pt', borderRight: '0.5px solid #ccc' }}>
                      <AF value={totalQty ? totalQty.toString() : ''} maxSize={5.5} minSize={3.5} />
                    </td>
                    <td style={{ padding: '1px 3px' }}></td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

          {/* Bottom row */}
          <tr>
            <td style={{ padding: 0, verticalAlign: 'top' }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', height: '100%' }}>
                <tbody>
                  <tr>
                    <td style={{ padding: '2px 3px', fontSize: '3pt', color: '#555', lineHeight: 1.3, borderBottom: '0.5px solid #000' }}>
                      I/We hereby confirm that particulars of goods as described in the consignment note does not mismatch with actual goods and we/I am/are responsible for the goods if any claim arises. We/I have read the terms &amp; conditions printed on the consignment note &amp; agree to be bound by the same.
                    </td>
                  </tr>
                  <tr>
                    <td style={{ background: '#333', color: '#fff', fontWeight: 700, textAlign: 'center', fontSize: '5.5pt', padding: '1px 3px' }}>
                      CONSIGNOR SIGNATURE
                    </td>
                  </tr>
                  <tr>
                    <td style={{ height: 10, padding: '2px 3px', verticalAlign: 'bottom', fontSize: '5pt', color: '#666' }}>
                      Sign: __________________ &nbsp; Date: ________
                    </td>
                  </tr>
                  <tr>
                    <td style={{ background: '#333', color: '#fff', fontWeight: 700, textAlign: 'center', fontSize: '5.5pt', padding: '1px 3px', borderTop: '0.5px solid #000' }}>
                      EXPECTED DELIVERY DATE
                    </td>
                  </tr>
                  <tr>
                    <td style={{ height: 14, padding: '2px 3px', verticalAlign: 'middle', textAlign: 'center' }}>
                      <span className="lr-field-value" style={{ fontSize: '7pt', fontWeight: 700 }}>
                        {lr.expectedDeliveryDate || <span style={{ color: '#aaa' }}>—</span>}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td style={{ padding: 0, verticalAlign: 'top' }}>
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ background: '#333', color: '#fff', fontWeight: 700, textAlign: 'center', fontSize: '5.5pt', padding: '1px 3px' }}>
                  SPACE FOR ACKNOWLEDGMENT (CONSIGNEE)
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '2px 3px', fontSize: '5pt', color: '#666' }}>
                  <div style={{ marginBottom: 4 }}>Date:</div>
                  <div>Sign / Stamp:</div>
                </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div style={{ fontSize: '4.5pt', color: '#666', marginTop: 2, paddingLeft: 2 }}>
        CAUTION: Any copy of this Consignment note is not negotiable through any Bank/financial institution/Agency for collection discounting or Credit purposes.
      </div>
    </div>
  );
}

export default function LRPreview({ lr, id }) {
  const copyTypes = Array.isArray(lr.copyType) ? lr.copyType : (lr.copyType ? [lr.copyType] : []);
  const list = copyTypes.length > 0 ? copyTypes : ['Lorry Copy'];

  return (
    <div id={id}>
      {list.map((copyLabel, idx) => (
        <div key={copyLabel + idx} className="lr-copy-page" style={idx > 0 ? { marginTop: 12 } : undefined}>
          <LRSheet lr={lr} copyLabel={copyLabel} />
        </div>
      ))}
    </div>
  );
}
