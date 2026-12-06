// ============================================================================
// SSU Bulan Campus — Verified Student Housing & Boarding House Portal
// Complete Figma Interactive Prototype Generator Plugin (code.js)
// ============================================================================
// Generates ALL 24 screens across 4 rows (1440x900) mirroring every feature of
// the live Google AI Studio application:
//   Row 0: Home (Hero, Featured, Weather, FAQ, Footer), Verification Guide,
//          Portal Hub, Password Recovery & Reset, Google Email Verification Modal
//   Row 1: Student Portal (Sign In, Register + Password Meter, 6-Digit Email
//          Activation, Listings Grid + Persistent Filters, Map View, Compare/Report)
//   Row 2: Student Detail Tabs (Overview, Nearby 500m Map, Student Reviews),
//          Print Record & Lightbox Modals, Messages & Viewing Schedule, Profile
//   Row 3: Owner Portal (Sign In & Register, Submit Boarding House + Banner),
//          Verifier Portal (Verifier Login, Analytics Dashboard, Pending Queue &
//          Reports, 3-Point Inspection Checklist & Status Manager)
// ============================================================================

(async function () {
  var W = 1440;
  var H = 900;
  var GAP_X = 140;
  var GAP_Y = 180;

  var COLORS = {
    maroon: '#800000',
    maroonHover: '#660000',
    maroonHero: '#4d0000',
    maroonDeep: '#330000',
    amber: '#D97706',
    amberBright: '#FBBF24',
    amberLight: '#FFFBEB',
    amberSoft: '#FEF3C7',
    amberText: '#FDE68A',
    blue: '#2563EB',
    blueLight: '#EFF6FF',
    emerald: '#059669',
    emeraldLight: '#ECFDF5',
    rose: '#E11D48',
    roseLight: '#FFF1F2',
    fbBlue: '#1877F2',
    msgBlue: '#0084FF',
    bg: '#FAFAFA',
    white: '#FFFFFF',
    zinc50: '#FAFAFA',
    zinc100: '#F4F4F5',
    zinc200: '#E4E4E7',
    zinc300: '#D4D4D8',
    zinc400: '#A1A1AA',
    zinc500: '#71717A',
    zinc600: '#52525B',
    zinc700: '#3F3F46',
    zinc800: '#27272A',
    zinc900: '#18181B',
    zinc950: '#09090B'
  };

  var FONTS = {
    regular: { family: 'Inter', style: 'Regular' },
    medium: { family: 'Inter', style: 'Medium' },
    semibold: { family: 'Inter', style: 'Semi Bold' },
    bold: { family: 'Inter', style: 'Bold' },
    extrabold: { family: 'Inter', style: 'Extra Bold' }
  };

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    var num = parseInt(clean, 16);
    return {
      r: ((num >> 16) & 255) / 255,
      g: ((num >> 8) & 255) / 255,
      b: (num & 255) / 255
    };
  }

  function solid(hex, opacity) {
    var paint = { type: 'SOLID', color: hexToRgb(hex) };
    if (typeof opacity === 'number') paint.opacity = opacity;
    return [paint];
  }

  async function loadAvailableFonts() {
    var keys = Object.keys(FONTS);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      try {
        await figma.loadFontAsync(FONTS[k]);
      } catch (e) {
        try {
          FONTS[k] = { family: 'Inter', style: 'Regular' };
          await figma.loadFontAsync(FONTS[k]);
        } catch (e2) {
          FONTS[k] = { family: 'Roboto', style: 'Regular' };
          await figma.loadFontAsync(FONTS[k]);
        }
      }
    }
  }

  function makeFrame(name, col, row, bgHex) {
    var frame = figma.createFrame();
    frame.name = name;
    frame.resize(W, H);
    frame.x = col * (W + GAP_X);
    frame.y = row * (H + GAP_Y);
    frame.fills = solid(bgHex || COLORS.bg);
    frame.clipsContent = true;
    figma.currentPage.appendChild(frame);
    return frame;
  }

  function addRect(parent, x, y, w, h, fillHex, radius, strokeHex, strokeWeight) {
    var rect = figma.createRectangle();
    rect.x = x;
    rect.y = y;
    rect.resize(w, h);
    rect.fills = fillHex ? solid(fillHex) : [];
    if (typeof radius === 'number') rect.cornerRadius = radius;
    if (strokeHex) {
      rect.strokes = solid(strokeHex);
      rect.strokeWeight = strokeWeight || 1;
    }
    parent.appendChild(rect);
    return rect;
  }

  function addEllipse(parent, x, y, w, h, fillHex, strokeHex, strokeWeight) {
    var el = figma.createEllipse();
    el.x = x;
    el.y = y;
    el.resize(w, h);
    el.fills = fillHex ? solid(fillHex) : [];
    if (strokeHex) {
      el.strokes = solid(strokeHex);
      el.strokeWeight = strokeWeight || 1.5;
    }
    parent.appendChild(el);
    return el;
  }

  function addText(parent, x, y, content, size, weightKey, colorHex, width, align) {
    var txt = figma.createText();
    txt.fontName = FONTS[weightKey || 'regular'];
    txt.characters = String(content);
    txt.fontSize = size || 14;
    txt.fills = solid(colorHex || COLORS.zinc900);
    txt.x = x;
    txt.y = y;
    if (width) {
      txt.textAutoResize = 'HEIGHT';
      txt.resize(width, txt.height);
    }
    if (align) {
      txt.textAlignHorizontal = align;
    }
    parent.appendChild(txt);
    return txt;
  }

  function addButton(parent, x, y, w, h, label, bgHex, textHex, strokeHex, radius) {
    var groupFrame = figma.createFrame();
    groupFrame.name = 'Btn: ' + label;
    groupFrame.x = x;
    groupFrame.y = y;
    groupFrame.resize(w, h);
    groupFrame.fills = bgHex ? solid(bgHex) : [];
    groupFrame.cornerRadius = typeof radius === 'number' ? radius : 10;
    if (strokeHex) {
      groupFrame.strokes = solid(strokeHex);
      groupFrame.strokeWeight = 1.2;
    }
    parent.appendChild(groupFrame);

    var textNode = addText(groupFrame, 8, Math.round((h - 14) / 2), label, 11.5, 'bold', textHex || COLORS.white, w - 16, 'CENTER');
    textNode.y = Math.round((h - textNode.height) / 2);
    return groupFrame;
  }

  function addBadge(parent, x, y, label, bgHex, textHex, strokeHex) {
    var w = Math.max(74, Math.round(label.length * 6.5 + 20));
    var box = figma.createFrame();
    box.x = x;
    box.y = y;
    box.resize(w, 24);
    box.fills = solid(bgHex);
    box.cornerRadius = 7;
    if (strokeHex) {
      box.strokes = solid(strokeHex);
      box.strokeWeight = 1;
    }
    parent.appendChild(box);
    var t = addText(box, 6, 4, label, 10, 'bold', textHex, w - 12, 'CENTER');
    t.y = Math.round((24 - t.height) / 2);
    return box;
  }

  function addInput(parent, x, y, w, h, label, value, isPassword) {
    var box = addRect(parent, x, y, w, h, COLORS.zinc50, 12, COLORS.zinc300, 1);
    addText(parent, x + 12, y + 6, label, 10, 'semibold', COLORS.zinc500);
    addText(parent, x + 12, y + 23, value || '', 11.5, 'medium', COLORS.zinc900, w - 44);
    if (isPassword) {
      addText(parent, x + w - 36, y + 18, 'Eye', 10, 'semibold', COLORS.zinc400);
    }
    return box;
  }

  // Official Sorsogon State University (1907) Circular Seal Emblem
  function addSsuSeal(parent, x, y, size) {
    var seal = figma.createFrame();
    seal.name = 'SSU 1907 Official Seal';
    seal.x = x;
    seal.y = y;
    seal.resize(size, size);
    seal.fills = solid(COLORS.white);
    seal.cornerRadius = size / 2;
    seal.strokes = solid(COLORS.amberBright);
    seal.strokeWeight = Math.max(1.5, size * 0.04);
    seal.clipsContent = true;
    parent.appendChild(seal);

    addEllipse(seal, size * 0.06, size * 0.06, size * 0.88, size * 0.88, COLORS.maroon);
    addEllipse(seal, size * 0.12, size * 0.12, size * 0.76, size * 0.76, COLORS.zinc100, COLORS.maroon, 1);
    addEllipse(seal, size * 0.24, size * 0.24, size * 0.52, size * 0.52, COLORS.zinc500, COLORS.zinc300, 1);
    addEllipse(seal, size * 0.34, size * 0.27, size * 0.32, size * 0.28, '#FEF08A');
    addRect(seal, size * 0.45, size * 0.42, size * 0.10, size * 0.30, COLORS.zinc900, 2);
    addEllipse(seal, size * 0.41, size * 0.27, size * 0.18, size * 0.16, COLORS.maroon);
    addRect(seal, size * 0.28, size * 0.75, size * 0.44, size * 0.15, COLORS.maroon, 4);
    if (size >= 36) {
      addText(seal, 0, Math.round(size * 0.76), '1907', Math.max(7, Math.round(size * 0.13)), 'extrabold', COLORS.white, size, 'CENTER');
    }
    return seal;
  }

  function addPasswordMeter(parent, x, y, w) {
    addRect(parent, x, y, w, 120, COLORS.zinc50, 12, COLORS.zinc200, 1);
    addText(parent, x + 14, y + 10, 'Password Strength', 11, 'semibold', COLORS.zinc600);
    addText(parent, x + w - 94, y + 10, 'STRONG', 11, 'bold', COLORS.emerald, 80, 'RIGHT');
    var segW = Math.floor((w - 28 - 18) / 4);
    for (var b = 0; b < 4; b++) {
      addRect(parent, x + 14 + b * (segW + 6), y + 32, segW, 6, COLORS.emerald, 3);
    }
    addText(parent, x + 14, y + 48, '[OK] At least 8 characters', 10.5, 'medium', COLORS.emerald);
    addText(parent, x + 14, y + 69, '[OK] Includes at least one number (0-9)', 10.5, 'medium', COLORS.emerald);
    addText(parent, x + 14, y + 90, '[OK] Includes a special character (!@#$%^&*)', 10.5, 'medium', COLORS.emerald);
  }

  function addListingCard(parent, x, y, w, h, data) {
    addRect(parent, x, y, w, h, COLORS.white, 18, COLORS.zinc200, 1);
    addRect(parent, x + 12, y + 12, w - 24, 154, COLORS.zinc200, 12);
    addBadge(parent, x + 22, y + 22, data.status || 'VERIFIED', COLORS.emerald, COLORS.white);
    addBadge(parent, x + w - 166, y + 22, data.compared ? '✓ Comparing' : '+ Compare', data.compared ? COLORS.maroon : COLORS.white, data.compared ? COLORS.amberText : COLORS.zinc700, data.compared ? COLORS.amberBright : COLORS.zinc300);
    addBadge(parent, x + w - 76, y + 22, 'Save', COLORS.white, COLORS.rose, '#FECDD3');
    addBadge(parent, x + w - 118, y + 132, '₱' + data.price + ' / mo', COLORS.maroon, COLORS.amberText, COLORS.amberBright);

    addText(parent, x + 16, y + 178, data.area + ' • ' + data.facCount + ' Facilities', 10.5, 'semibold', COLORS.maroon);
    addText(parent, x + 16, y + 198, data.name, 14.5, 'bold', COLORS.zinc900, w - 32);
    addText(parent, x + 16, y + 224, data.desc, 11, 'regular', COLORS.zinc600, w - 32);
    addBadge(parent, x + 16, y + 266, data.fac1, COLORS.zinc100, COLORS.zinc700);
    addBadge(parent, x + 114, y + 266, data.fac2, COLORS.zinc100, COLORS.zinc700);

    addRect(parent, x + 16, y + h - 54, w - 32, 1, COLORS.zinc100);
    addText(parent, x + 16, y + h - 38, 'Verified Oct 2026', 10.5, 'medium', COLORS.zinc400);
    return addButton(parent, x + w - 122, y + h - 44, 106, 32, 'View Details ->', COLORS.white, COLORS.maroon, null, 8);
  }

  function addFooter(parent, y) {
    addRect(parent, 0, y, W, 900 - y, COLORS.maroonHero);
    addRect(parent, 0, y, W, 3, COLORS.amberBright);
    addSsuSeal(parent, 72, y + 20, 38);
    addText(parent, 120, y + 24, 'SSU Bulan Housing', 14, 'bold', COLORS.white);
    addText(parent, 72, y + 68, 'Zone VIII Poblacion (Barangay 8 - Loyo), Bulan, Sorsogon • support@ssubulan-housing.edu.ph', 10.5, 'regular', COLORS.zinc300);

    addRect(parent, 740, y + 18, 628, 86, COLORS.maroonDeep, 16, COLORS.amberBright, 1);
    addText(parent, 760, y + 28, 'Looking for Trusted Student Housing in Bulan?', 12.5, 'bold', COLORS.white);
    addRect(parent, 760, y + 54, 410, 36, COLORS.white, 8);
    addText(parent, 774, y + 65, 'Enter email for Bulan room alerts...', 10.5, 'regular', COLORS.zinc400);
    addButton(parent, 1180, y + 54, 170, 36, 'Subscribe Alerts', COLORS.amberBright, COLORS.maroon, null, 8);
  }

  async function linkClick(node, destinationFrame) {
    if (!node || !destinationFrame) return;
    await node.setReactionsAsync([
      {
        trigger: { type: 'ON_CLICK' },
        action: {
          type: 'NODE',
          destinationId: destinationFrame.id,
          navigation: 'NAVIGATE',
          transition: {
            type: 'SMART_ANIMATE',
            easing: { type: 'EASE_IN_AND_OUT' },
            duration: 0.28
          },
          preserveScrollPosition: false
        }
      }
    ]);
  }

  async function linkBack(node) {
    if (!node) return;
    await node.setReactionsAsync([
      {
        trigger: { type: 'ON_CLICK' },
        action: { type: 'BACK' }
      }
    ]);
  }

  // Matches src/components/Navbar.tsx exact layout & role modes
  function addNavbar(frame, activeTab, mode) {
    var navMode = mode || 'PUBLIC'; // PUBLIC | STUDENT | OWNER | VERIFIER
    addRect(frame, 0, 0, W, 72, COLORS.white, 0, COLORS.zinc200, 1);

    addSsuSeal(frame, 72, 14, 44);
    addText(frame, 128, 17, 'SSU Bulan Housing', 16, 'extrabold', COLORS.maroon);
    var subtitle =
      navMode === 'STUDENT' ? 'STUDENT PORTAL' :
      navMode === 'OWNER' ? 'OWNER PORTAL' :
      navMode === 'VERIFIER' ? 'VERIFIER ADMIN' :
      'VERIFIED BOARDING GUIDE';
    addText(frame, 128, 38, subtitle, 10, 'bold', COLORS.amber);

    var navHome = addButton(
      frame, 570, 18, 80, 36, 'Home',
      COLORS.white, activeTab === 'HOME' ? COLORS.maroon : COLORS.zinc600, null, 6
    );
    if (activeTab === 'HOME') {
      addRect(frame, 584, 52, 52, 2.5, COLORS.maroon, 1);
    }

    var navSecond = null;
    if (navMode === 'OWNER') {
      navSecond = addButton(
        frame, 662, 18, 174, 36, 'How Verification Works',
        COLORS.white, activeTab === 'HOW' ? COLORS.maroon : COLORS.zinc600, null, 6
      );
      if (activeTab === 'HOW') {
        addRect(frame, 672, 52, 154, 2.5, COLORS.maroon, 1);
      }
    } else {
      navSecond = addButton(
        frame, 662, 18, 134, 36, 'Verified Listings',
        COLORS.white, activeTab === 'LISTINGS' ? COLORS.maroon : COLORS.zinc600, null, 6
      );
      if (activeTab === 'LISTINGS') {
        addRect(frame, 672, 52, 114, 2.5, COLORS.maroon, 1);
      }
    }

    addButton(frame, navMode === 'PUBLIC' ? 1170 : 916, 18, 36, 36, '◐', COLORS.zinc100, COLORS.zinc700, COLORS.zinc200, 10);

    var navLogin = null;
    var navMessages = null;
    var navPrimaryRole = null;
    var navProfile = null;
    var navDash = null;
    var navLogout = null;

    if (navMode === 'PUBLIC') {
      navLogin = addButton(frame, 1218, 18, 150, 36, 'Account Login', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 8);
    } else {
      navMessages = addButton(
        frame, 962, 18, 94, 36, 'Messages',
        activeTab === 'MESSAGES' ? COLORS.maroon : COLORS.amberLight,
        activeTab === 'MESSAGES' ? COLORS.amberText : COLORS.maroon,
        COLORS.amberBright, 8
      );

      if (navMode === 'OWNER') {
        navPrimaryRole = addButton(frame, 1066, 18, 156, 36, '+ Add Boarding House', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 8);
        navProfile = addButton(frame, 1232, 18, 98, 36, 'Aling Maria', COLORS.zinc100, COLORS.zinc800, COLORS.zinc200, 8);
      } else if (navMode === 'VERIFIER') {
        navProfile = addButton(frame, 1066, 18, 136, 36, 'Engr. Technologia', COLORS.zinc100, COLORS.zinc800, COLORS.zinc200, 8);
        navDash = addButton(frame, 1212, 18, 118, 36, 'Dashboard', COLORS.amberLight, COLORS.maroon, COLORS.amberBright, 8);
      } else {
        navPrimaryRole = addButton(frame, 1066, 18, 92, 36, 'Favorites', COLORS.roseLight, COLORS.rose, '#FECDD3', 8);
        navProfile = addButton(frame, 1168, 18, 162, 36, 'John Gicanal', COLORS.zinc100, COLORS.zinc800, COLORS.zinc200, 8);
      }
      navLogout = addButton(frame, 1338, 18, 30, 36, '->', COLORS.white, COLORS.zinc500, null, 8);
    }

    return {
      home: navHome,
      second: navSecond,
      login: navLogin,
      messages: navMessages,
      primaryRole: navPrimaryRole,
      profile: navProfile,
      dash: navDash,
      logout: navLogout
    };
  }

  // ============================================================================
  // CREATE ALL 24 SYSTEM FRAMES (4 ROWS x 6 COLUMNS)
  // ============================================================================
  await loadAvailableFonts();
  figma.notify('Generating complete 24-screen SSU Bulan Housing Prototype...');

  // Row 0: Home, Verification & Shared Auth Modals
  var f01HomeTop = makeFrame('01 - Home Hero & Value Props', 0, 0, COLORS.bg);
  var f02HomeBot = makeFrame('02 - Home Listings, Weather, FAQ & Footer', 1, 0, COLORS.bg);
  var f03How = makeFrame('03 - How Boarding House Verification Works', 2, 0, COLORS.bg);
  var f04LoginHub = makeFrame('04 - Select Your Portal Access', 3, 0, COLORS.bg);
  var f05Recovery = makeFrame('05 - Forgot & Reset Password (Brevo)', 4, 0, COLORS.bg);
  var f06GoogleModal = makeFrame('06 - Google Sign-In Email Code Modal', 5, 0, COLORS.zinc900);

  // Row 1: Student Auth, Listings Directory, Map & Compare/Report
  var f07StudentLogin = makeFrame('07 - Student Sign In', 0, 1, COLORS.bg);
  var f08StudentReg = makeFrame('08 - Student Register & Password Meter', 1, 1, COLORS.bg);
  var f09EmailActivate = makeFrame('09 - Mandatory 6-Digit Email Activation', 2, 1, COLORS.bg);
  var f10ListingsGrid = makeFrame('10 - Verified Listings (Grid + Filters)', 3, 1, COLORS.bg);
  var f11ListingsMap = makeFrame('11 - Verified Listings (Interactive Campus Map)', 4, 1, COLORS.bg);
  var f12CompareReport = makeFrame('12 - Side-by-Side Compare & Report Modals', 5, 1, COLORS.zinc900);

  // Row 2: Listing Detail Tabs, Print/Lightbox Modals, Messages & Profile
  var f13DetailOverview = makeFrame('13 - Listing Detail: Overview & Facilities', 0, 2, COLORS.bg);
  var f14DetailNearby = makeFrame('14 - Listing Detail: Nearby & 500m Map', 1, 2, COLORS.bg);
  var f15DetailReviews = makeFrame('15 - Listing Detail: Student Reviews & Ratings', 2, 2, COLORS.bg);
  var f16PrintLightbox = makeFrame('16 - Print Verification Record & Lightbox', 3, 2, COLORS.zinc900);
  var f17Messages = makeFrame('17 - Messages & Schedule Viewing', 4, 2, COLORS.bg);
  var f18Profile = makeFrame('18 - User Profile & Role Badge', 5, 2, COLORS.bg);

  // Row 3: Owner Portal & Verifier Admin Portal
  var f19OwnerAuth = makeFrame('19 - Owner Sign In & Owner Registration', 0, 3, COLORS.bg);
  var f20OwnerSubmit = makeFrame('20 - Submit Boarding House & Owner Banner', 1, 3, COLORS.bg);
  var f21VerifierLogin = makeFrame('21 - Admin & Verifier Portal Sign In', 2, 3, COLORS.bg);
  var f22VerifierAnalytics = makeFrame('22 - Verifier Dashboard: Stats & Analytics', 3, 3, COLORS.bg);
  var f23VerifierQueues = makeFrame('23 - Verifier Dashboard: Pending & Reports', 4, 3, COLORS.bg);
  var f24ListingVerify = makeFrame('24 - Verifier Checklist Inspection & Status', 5, 3, COLORS.bg);

  // ============================================================================
  // 01 HOME HERO & VALUE PROPS
  // ============================================================================
  var nav01 = addNavbar(f01HomeTop, 'HOME', 'PUBLIC');
  addRect(f01HomeTop, 0, 72, W, 430, COLORS.maroonHero);
  addRect(f01HomeTop, 0, 499, W, 3, COLORS.amberBright);

  addRect(f01HomeTop, 72, 114, 430, 34, COLORS.maroonDeep, 8, COLORS.amberBright, 1);
  addSsuSeal(f01HomeTop, 80, 120, 22);
  addText(f01HomeTop, 110, 124, 'Sorsogon State University – Bulan Campus Verified Housing', 11.5, 'bold', COLORS.amberText);

  addText(f01HomeTop, 72, 168, 'Find Your Verified Boarding House in Bulan.', 48, 'extrabold', COLORS.white, 780);
  addText(f01HomeTop, 72, 294, 'Stop wasting money on transportation and outdated social media posts. Every boarding house listed here is personally inspected and verified by our trusted team verifiers.', 16, 'regular', COLORS.zinc200, 700);

  // Search Form (Query + Barangay Dropdown + Search Listings)
  addRect(f01HomeTop, 72, 366, 780, 68, COLORS.white, 16, COLORS.amberBright, 1.2);
  addRect(f01HomeTop, 84, 377, 346, 46, COLORS.zinc50, 10, COLORS.zinc200, 1);
  addText(f01HomeTop, 102, 393, 'Search by name, street, or description...', 12, 'regular', COLORS.zinc400);
  addRect(f01HomeTop, 440, 377, 218, 46, COLORS.zinc50, 10, COLORS.zinc200, 1);
  addText(f01HomeTop, 454, 393, 'All Areas (Bulan, Sorsogon)', 12, 'medium', COLORS.zinc700);
  var btn01Search = addButton(f01HomeTop, 668, 377, 170, 46, 'Search Listings', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 10);

  addText(f01HomeTop, 72, 456, '[OK] 100% Physically Inspected     [OK] Accurate Student Prices     [OK] Direct Owner Messenger Links', 12, 'medium', COLORS.zinc200);

  // Quick Scroll CTA to Home Lower Section
  var btn01ScrollBot = addButton(f01HomeTop, 1100, 444, 268, 36, 'View Featured, Weather & FAQ ↓', COLORS.maroonDeep, COLORS.amberText, COLORS.amberBright, 10);

  // Why Use SSU Bulan Housing Verification? (3 Cards)
  addText(f01HomeTop, 72, 536, 'Why Use SSU Bulan Housing Verification?', 26, 'extrabold', COLORS.zinc900, 1296, 'CENTER');
  addText(f01HomeTop, 372, 574, 'Designed specifically for students and parents searching for secure, affordable student housing in Bulan.', 13, 'regular', COLORS.zinc600, 696, 'CENTER');

  var props01 = [
    { t: 'Trusted Verification', d: 'Our team checks every room, reviews monthly rental pricing, inspects safety facilities, and confirms current availability before publishing.' },
    { t: 'Direct Messenger Contact', d: 'Connect instantly with boarding house owners or agents via pre-filled Facebook Messenger links without intermediary fees.' },
    { t: 'No Transportation Waste', d: 'Browse exact distances to SSU Bulan Campus, complete facility lists, clear photos, and exact prices from your phone before visiting.' }
  ];
  for (var p01 = 0; p01 < props01.length; p01++) {
    var px01 = 72 + p01 * 444;
    addRect(f01HomeTop, px01, 622, 408, 224, COLORS.white, 22, COLORS.zinc200, 1);
    addRect(f01HomeTop, px01 + 28, 650, 46, 46, COLORS.maroon, 12, COLORS.amberBright, 1);
    addText(f01HomeTop, px01 + 28, 665, '0' + (p01 + 1), 14, 'extrabold', COLORS.amberText, 46, 'CENTER');
    addText(f01HomeTop, px01 + 28, 712, props01[p01].t, 17, 'bold', COLORS.zinc900, 352);
    addText(f01HomeTop, px01 + 28, 742, props01[p01].d, 12, 'regular', COLORS.zinc600, 352);
  }

  // ============================================================================
  // 02 HOME FEATURED LISTINGS, WEATHER WIDGET, FAQ & FOOTER
  // ============================================================================
  var nav02 = addNavbar(f02HomeBot, 'HOME', 'PUBLIC');
  addText(f02HomeBot, 72, 92, 'Featured Verified Boarding Houses', 22, 'extrabold', COLORS.zinc900);
  addText(f02HomeBot, 72, 122, 'Recently inspected and approved accommodations near SSU Bulan Campus.', 12, 'regular', COLORS.zinc600);
  var btn02BrowseAll = addButton(f02HomeBot, 1148, 96, 220, 36, 'Browse All Verified Listings ->', COLORS.white, COLORS.maroon, COLORS.zinc200, 8);

  var featData = [
    { name: 'Bulan Sunrise Dormitory & Bedspace', area: 'Zone VIII Poblacion', price: '1,500', fac1: 'Wi-Fi', fac2: 'Study Area', facCount: 5, desc: '5 mins walk to SSU Gate. Submeters, CCTV & study lounge.' },
    { name: 'Collegiate Haven Private Room', area: 'Santa Remedios', price: '2,500', fac1: 'Aircon', fac2: 'Private Bath', facCount: 6, desc: 'Quiet single/double student rooms near Campus Gate 2.' },
    { name: 'SSU Scholars Lodge & Boarding', area: 'Obrero, Bulan', price: '1,200', fac1: 'Water Included', fac2: 'CCTV Security', facCount: 4, desc: 'Budget-friendly student lodging with curated study tables.' }
  ];
  var homeCardBtns = [];
  for (var fc = 0; fc < featData.length; fc++) {
    homeCardBtns.push(addListingCard(f02HomeBot, 72 + fc * 444, 152, 408, 336, featData[fc]));
  }

  // Realtime Weather Widget + Student FAQ Split
  addRect(f02HomeBot, 72, 506, 620, 244, COLORS.maroonDeep, 22, COLORS.amberBright, 1);
  addText(f02HomeBot, 96, 526, 'BULAN, SORSOGON REALTIME WEATHER', 11.5, 'bold', COLORS.amberText);
  addBadge(f02HomeBot, 540, 522, 'SSU Campus Area', COLORS.maroonHero, COLORS.amberText, COLORS.amberBright);
  var wCards = [
    { k: 'Temperature', v: '28°C' },
    { k: 'Condition', v: 'Partly Cloudy' },
    { k: 'Humidity', v: '78%' },
    { k: 'Wind Speed', v: '12 km/h' }
  ];
  for (var wc = 0; wc < wCards.length; wc++) {
    var wcx = 96 + (wc % 2) * 290;
    var wcy = 564 + Math.floor(wc / 2) * 70;
    addRect(f02HomeBot, wcx, wcy, 276, 58, COLORS.maroonHero, 14, COLORS.amberBright, 0.8);
    addText(f02HomeBot, wcx + 14, wcy + 10, wCards[wc].k, 10, 'regular', COLORS.zinc300);
    addText(f02HomeBot, wcx + 14, wcy + 28, wCards[wc].v, 14, 'extrabold', COLORS.white);
  }
  addText(f02HomeBot, 96, 714, 'Live weather data from Open-Meteo for Bulan, Sorsogon.', 11, 'regular', COLORS.zinc300);

  // Student FAQ Accordion
  addRect(f02HomeBot, 716, 506, 652, 244, COLORS.white, 22, COLORS.zinc200, 1);
  addBadge(f02HomeBot, 740, 524, 'Student FAQ & Guide', COLORS.amberSoft, COLORS.maroon, COLORS.amberBright);
  addText(f02HomeBot, 900, 526, 'Frequently Asked Questions', 15, 'extrabold', COLORS.zinc900);
  addRect(f02HomeBot, 740, 562, 604, 84, COLORS.zinc50, 12, COLORS.zinc200, 1);
  addText(f02HomeBot, 756, 572, '1. How does the boarding house verification process work?', 11.5, 'bold', COLORS.zinc900);
  addText(f02HomeBot, 756, 594, 'Official SSU Bulan verifiers physically inspect room dimensions, sanitary facilities, electrical safety, owner credentials, and pricing fairness.', 10.5, 'regular', COLORS.zinc600, 572);
  addRect(f02HomeBot, 740, 656, 604, 38, COLORS.zinc50, 10, COLORS.zinc200, 1);
  addText(f02HomeBot, 756, 668, '2. What should I know about lease agreements and monthly rental payments?', 11, 'bold', COLORS.zinc800);
  addRect(f02HomeBot, 740, 702, 604, 38, COLORS.zinc50, 10, COLORS.zinc200, 1);
  addText(f02HomeBot, 756, 714, '3. Are the boarding houses safe & within 500m of SSU Bulan Gate?', 11, 'bold', COLORS.zinc800);

  addFooter(f02HomeBot, 770);

  // ============================================================================
  // 03 HOW BOARDING HOUSE VERIFICATION WORKS
  // ============================================================================
  var nav03 = addNavbar(f03How, 'HOW', 'OWNER');
  addBadge(f03How, 560, 96, 'Technologia Team - SSU Bulan Campus', COLORS.amberLight, COLORS.maroon, COLORS.amberBright);
  addText(f03How, 72, 134, 'How Boarding House Verification Works', 32, 'extrabold', COLORS.zinc900, 1296, 'CENTER');
  addText(f03How, 272, 180, 'Our mission is to protect Sorsogon State University students from online scams, inaccurate pricing, and transportation waste by personally inspecting every listing before it appears publicly.', 13, 'regular', COLORS.zinc600, 896, 'CENTER');

  var steps03 = [
    { n: '01', title: 'Owner Submission', desc: 'Boarding house owners or agents submit their accommodation details, monthly rental rates, facilities, and contact info.' },
    { n: '02', title: 'Physical Inspection', desc: 'An authorized verifier from our campus team visits the location to complete our 3-point verification checklist (Price, Photos, Availability).' },
    { n: '03', title: 'Publish or Reject', desc: 'Approved listings go live instantly for students to browse. Rejected listings receive clear feedback for owner correction and resubmission.' }
  ];
  for (var s3 = 0; s3 < steps03.length; s3++) {
    var sx3 = 72 + s3 * 444;
    addRect(f03How, sx3, 240, 408, 178, COLORS.white, 16, COLORS.zinc200, 1);
    addRect(f03How, sx3 + 24, 264, 40, 40, COLORS.maroon, 10, COLORS.amberBright, 1);
    addText(f03How, sx3 + 24, 275, steps03[s3].n, 14, 'bold', COLORS.amberText, 40, 'CENTER');
    addText(f03How, sx3 + 24, 318, steps03[s3].title, 16, 'bold', COLORS.zinc900, 360);
    addText(f03How, sx3 + 24, 344, steps03[s3].desc, 12, 'regular', COLORS.zinc600, 360);
  }

  addRect(f03How, 72, 438, 1296, 370, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f03How, 104, 460, 'Understanding Listing Statuses', 19, 'bold', COLORS.zinc900);
  var statuses03 = [
    { tag: 'AWAITING_VERIFICATION', color: COLORS.amber, desc: 'Submitted by the owner but not yet visited by an authorized team verifier. Hidden from public student feed.' },
    { tag: 'VERIFIED', color: COLORS.emerald, desc: 'Successfully passed physical inspection & 3-point checklist. Fully visible to all SSU students with accurate pricing.' },
    { tag: 'REJECTED', color: COLORS.rose, desc: 'Failed verification (incorrect pricing or safety concerns) with detailed rejection reason for owner resubmission.' },
    { tag: 'RESERVED & TAKEN', color: COLORS.maroon, desc: 'Reserved means a student has held the room; Taken means fully occupied for the current semester.' },
    { tag: 'EXPIRED', color: COLORS.zinc500, desc: 'Listings without an availability update from the owner within 14 days are marked expired pending re-verification.' }
  ];
  for (var st3 = 0; st3 < statuses03.length; st3++) {
    var sy3 = 500 + st3 * 58;
    addRect(f03How, 104, sy3, 1232, 48, COLORS.zinc50, 10, COLORS.zinc200, 1);
    addBadge(f03How, 120, sy3 + 12, statuses03[st3].tag, COLORS.white, statuses03[st3].color, COLORS.zinc200);
    addText(f03How, 340, sy3 + 16, statuses03[st3].desc, 12, 'regular', COLORS.zinc700, 960);
  }
  var btn03Browse = addButton(f03How, 580, 830, 280, 44, 'Browse Verified Listings Now', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // ============================================================================
  // 04 SELECT YOUR PORTAL ACCESS (LoginHub.tsx)
  // ============================================================================
  var nav04 = addNavbar(f04LoginHub, '', 'PUBLIC');
  addBadge(f04LoginHub, 595, 114, 'SSU Bulan Campus Housing Portal', COLORS.amberSoft, COLORS.maroon, COLORS.amberBright);
  addText(f04LoginHub, 72, 152, 'Select Your Portal Access', 34, 'extrabold', COLORS.zinc900, 1296, 'CENTER');
  addText(f04LoginHub, 420, 198, 'Please select your role and sign in with your credentials to access the verified student accommodation and verification management system.', 13, 'regular', COLORS.zinc600, 600, 'CENTER');

  var portals04 = [
    {
      title: 'Student Portal',
      sub: 'For Sorsogon State University Bulan Campus students seeking verified accommodation.',
      bullets: ['Browse 100% verified listings', 'Calculate campus commute times', 'Share reviews and save favorites'],
      bar: COLORS.blue, iconBg: COLORS.blueLight, tag: 'STU',
      cta: 'Sign In as Student', subCta: 'New Student? Create an account'
    },
    {
      title: 'Owner Portal',
      sub: 'For boarding house landlords & property owners managing student rentals.',
      bullets: ['Submit & manage listings', 'Request SSU verifier inspection', 'Receive student inquiries'],
      bar: COLORS.amber, iconBg: COLORS.amberLight, tag: 'OWN',
      cta: 'Sign In as Owner', subCta: 'New Landlord? Register your account'
    },
    {
      title: 'Admin Verifier Portal',
      sub: 'For SSU Bulan housing verifiers and university administrative officers.',
      bullets: ['Review & inspect listings', 'Verify safety compliance', 'Reset all accounts & data'],
      bar: COLORS.maroon, iconBg: COLORS.amberSoft, tag: 'ADM',
      cta: 'Sign In as Verifier Admin', subCta: null
    }
  ];

  var portalBtns04 = [];
  var btn04StudentReg = null;
  var btn04OwnerReg = null;
  for (var pt4 = 0; pt4 < portals04.length; pt4++) {
    var px4 = 108 + pt4 * 420;
    addRect(f04LoginHub, px4, 260, 384, 520, COLORS.white, 18, COLORS.zinc200, 1);
    addRect(f04LoginHub, px4, 260, 384, 6, portals04[pt4].bar);
    addRect(f04LoginHub, px4 + 28, 294, 48, 48, portals04[pt4].iconBg, 12);
    addText(f04LoginHub, px4 + 28, 310, portals04[pt4].tag, 13, 'extrabold', portals04[pt4].bar, 48, 'CENTER');
    addText(f04LoginHub, px4 + 28, 360, portals04[pt4].title, 20, 'bold', COLORS.zinc900, 328);
    addText(f04LoginHub, px4 + 28, 392, portals04[pt4].sub, 12, 'regular', COLORS.zinc500, 328);
    for (var b4 = 0; b4 < portals04[pt4].bullets.length; b4++) {
      addText(f04LoginHub, px4 + 28, 456 + b4 * 30, '[OK] ' + portals04[pt4].bullets[b4], 12, 'medium', COLORS.zinc700, 328);
    }
    portalBtns04.push(addButton(
      f04LoginHub, px4 + 28, 636, 328, 44, portals04[pt4].cta,
      portals04[pt4].bar, pt4 === 2 ? COLORS.amberText : COLORS.white, pt4 === 2 ? COLORS.amberBright : null, 12
    ));
    if (portals04[pt4].subCta) {
      var sL = addButton(f04LoginHub, px4 + 28, 692, 328, 34, portals04[pt4].subCta, COLORS.white, portals04[pt4].bar, null, 8);
      if (pt4 === 0) btn04StudentReg = sL;
      if (pt4 === 1) btn04OwnerReg = sL;
    }
  }

  // ============================================================================
  // 05 FORGOT & RESET PASSWORD (Brevo Modal + /reset-password)
  // ============================================================================
  addText(f05Recovery, 72, 54, 'Password Recovery Flow (Brevo Email Link -> /reset-password)', 24, 'extrabold', COLORS.zinc900, 1296, 'CENTER');
  addRect(f05Recovery, 180, 120, 480, 640, COLORS.white, 24, COLORS.zinc200, 1);
  addRect(f05Recovery, 392, 160, 56, 56, COLORS.blueLight, 14);
  addText(f05Recovery, 392, 178, 'KEY', 14, 'extrabold', COLORS.blue, 56, 'CENTER');
  addText(f05Recovery, 220, 234, 'Reset Student / Owner / Admin Password', 19, 'extrabold', COLORS.zinc900, 400, 'CENTER');
  addText(f05Recovery, 220, 268, 'Enter your registered email to receive a 30-minute Brevo password reset link.', 12, 'regular', COLORS.zinc500, 400, 'CENTER');
  addInput(f05Recovery, 220, 324, 400, 56, 'Registered Email Address', 'jgicanal@sorsu.edu.ph', false);
  addButton(f05Recovery, 220, 404, 400, 46, 'Send Password Reset Link', COLORS.blue, COLORS.white, null, 12);
  addRect(f05Recovery, 220, 476, 400, 88, COLORS.emeraldLight, 14, COLORS.emerald, 1);
  addText(f05Recovery, 238, 494, 'Reset Link Dispatched via Brevo', 12, 'bold', COLORS.emerald);
  addText(f05Recovery, 238, 516, 'Check your inbox for the /reset-password link.', 11, 'regular', COLORS.zinc700);
  var btn05Back = addButton(f05Recovery, 220, 682, 400, 42, '<- Back to Login', COLORS.zinc100, COLORS.zinc700, null, 12);

  addRect(f05Recovery, 780, 120, 480, 640, COLORS.white, 24, COLORS.zinc200, 1);
  addRect(f05Recovery, 992, 154, 52, 52, COLORS.maroon, 12, COLORS.amberBright, 1);
  addText(f05Recovery, 992, 171, 'KEY', 13, 'extrabold', COLORS.amberText, 52, 'CENTER');
  addText(f05Recovery, 820, 218, 'Set New Password (/reset-password)', 19, 'extrabold', COLORS.zinc900, 400, 'CENTER');
  addInput(f05Recovery, 820, 264, 400, 52, 'Account Email', 'jgicanal@sorsu.edu.ph', false);
  addInput(f05Recovery, 820, 330, 400, 52, 'New Password', 'NewStrong@2026!', true);
  addPasswordMeter(f05Recovery, 820, 396, 400);
  addInput(f05Recovery, 820, 530, 400, 52, 'Confirm New Password', 'NewStrong@2026!', true);
  var btn05Update = addButton(f05Recovery, 820, 604, 400, 46, 'Update Password', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // ============================================================================
  // 06 GOOGLE SIGN-IN EMAIL CODE MODAL
  // ============================================================================
  addRect(f06GoogleModal, 486, 120, 468, 660, COLORS.white, 28, COLORS.zinc200, 1);
  var btn06Close = addButton(f06GoogleModal, 904, 142, 32, 32, 'X', COLORS.zinc100, COLORS.zinc500, null, 8);
  addRect(f06GoogleModal, 692, 154, 56, 56, COLORS.white, 16, COLORS.zinc200, 1);
  addText(f06GoogleModal, 692, 170, 'G', 22, 'extrabold', COLORS.blue, 56, 'CENTER');
  addText(f06GoogleModal, 526, 222, 'Sign in with Google', 22, 'extrabold', COLORS.zinc900, 388, 'CENTER');
  addText(f06GoogleModal, 526, 254, 'Target: Student / Owner / Verifier Portal', 12, 'medium', COLORS.zinc500, 388, 'CENTER');

  addInput(f06GoogleModal, 526, 296, 388, 56, 'Google or University Email Address *', 'jgicanal@sorsu.edu.ph', false);
  addBadge(f06GoogleModal, 526, 368, 'jgicanal@sorsu.edu.ph', COLORS.blueLight, COLORS.blue);
  addBadge(f06GoogleModal, 694, 368, 'student@ssubulan.edu.ph', COLORS.zinc100, COLORS.zinc700);
  addButton(f06GoogleModal, 526, 412, 388, 44, 'Send Verification Code', COLORS.blue, COLORS.white, null, 12);

  addRect(f06GoogleModal, 526, 476, 388, 128, COLORS.zinc50, 16, COLORS.zinc200, 1);
  addText(f06GoogleModal, 546, 492, 'Code sent strictly via Email (never displayed on form)', 11, 'bold', COLORS.zinc700);
  addRect(f06GoogleModal, 546, 524, 348, 54, COLORS.white, 12, COLORS.blue, 1.5);
  addText(f06GoogleModal, 546, 539, '•  •  •  •  •  •', 18, 'bold', COLORS.zinc400, 348, 'CENTER');

  var btn06Confirm = addButton(f06GoogleModal, 526, 626, 388, 46, 'Confirm & Sign In', COLORS.emerald, COLORS.white, null, 12);
  var btn06Cancel = addButton(f06GoogleModal, 526, 686, 388, 40, 'Cancel', COLORS.zinc100, COLORS.zinc700, null, 12);

  // ============================================================================
  // 07 STUDENT SIGN IN
  // ============================================================================
  var btn07Back = addButton(f07StudentLogin, 496, 48, 190, 32, '<- Back to Portal Selection', COLORS.bg, COLORS.zinc500, null, 8);
  addRect(f07StudentLogin, 496, 96, 448, 708, COLORS.white, 24, COLORS.zinc200, 1);
  addRect(f07StudentLogin, 692, 128, 56, 56, COLORS.blueLight, 14);
  addText(f07StudentLogin, 692, 147, 'STU', 14, 'extrabold', COLORS.blue, 56, 'CENTER');
  addText(f07StudentLogin, 536, 198, 'Student Sign In', 24, 'extrabold', COLORS.zinc900, 368, 'CENTER');
  addText(f07StudentLogin, 536, 232, 'Sign in with Google or use pre-filled demo credentials.', 12, 'regular', COLORS.zinc500, 368, 'CENTER');

  addRect(f07StudentLogin, 536, 266, 368, 42, COLORS.zinc100, 12, COLORS.zinc200, 1);
  addButton(f07StudentLogin, 540, 270, 180, 34, 'Sign In', COLORS.white, COLORS.blue, null, 8);
  var tab07Register = addButton(f07StudentLogin, 720, 270, 180, 34, 'Create Account', COLORS.zinc100, COLORS.zinc500, null, 8);

  var btn07Google = addButton(f07StudentLogin, 536, 326, 368, 44, 'G  Sign in with Google', COLORS.white, COLORS.zinc700, COLORS.zinc300, 12);
  addText(f07StudentLogin, 536, 386, '---------- OR STUDENT ACCOUNT ----------', 10, 'bold', COLORS.zinc400, 368, 'CENTER');
  addInput(f07StudentLogin, 536, 412, 368, 56, 'Student Email (@sorsu.edu.ph)', 'student@ssubulan.edu.ph', false);
  var btn07Forgot = addButton(f07StudentLogin, 770, 480, 134, 24, 'Forgot Password?', COLORS.white, COLORS.blue, null, 6);
  addInput(f07StudentLogin, 536, 508, 368, 56, 'Password (min 6 chars)', '••••••••••', true);
  var btn07Submit = addButton(f07StudentLogin, 536, 588, 368, 46, 'Sign In to Student Portal', COLORS.blue, COLORS.white, null, 12);
  addText(f07StudentLogin, 536, 654, 'Reset Demo Student Credentials', 11, 'semibold', COLORS.blue, 368, 'CENTER');

  // ============================================================================
  // 08 STUDENT REGISTER + PASSWORD STRENGTH METER
  // ============================================================================
  var btn08Back = addButton(f08StudentReg, 496, 30, 190, 32, '<- Back to Portal Selection', COLORS.bg, COLORS.zinc500, null, 8);
  addRect(f08StudentReg, 496, 72, 448, 796, COLORS.white, 24, COLORS.zinc200, 1);
  addText(f08StudentReg, 536, 102, 'Student Registration', 22, 'extrabold', COLORS.zinc900, 368, 'CENTER');
  addText(f08StudentReg, 536, 134, 'Create a secure SSU Bulan student housing account.', 12, 'regular', COLORS.zinc500, 368, 'CENTER');

  addRect(f08StudentReg, 536, 166, 368, 42, COLORS.zinc100, 12, COLORS.zinc200, 1);
  var tab08SignIn = addButton(f08StudentReg, 540, 170, 180, 34, 'Sign In', COLORS.zinc100, COLORS.zinc500, null, 8);
  addButton(f08StudentReg, 720, 170, 180, 34, 'Create Account', COLORS.white, COLORS.blue, null, 8);

  addInput(f08StudentReg, 536, 224, 368, 52, 'Full Name', 'John Gicanal', false);
  addInput(f08StudentReg, 536, 288, 368, 52, 'Student Email (@sorsu.edu.ph)', 'jgicanal@sorsu.edu.ph', false);
  addInput(f08StudentReg, 536, 352, 368, 52, 'Password (min 8 chars, number & symbol)', 'Strong@2026!', true);
  addPasswordMeter(f08StudentReg, 536, 416, 368);
  addInput(f08StudentReg, 536, 550, 368, 52, 'Confirm Password', 'Strong@2026!', true);
  var btn08Create = addButton(f08StudentReg, 536, 620, 368, 46, 'Create Student Account', COLORS.blue, COLORS.white, null, 12);
  addText(f08StudentReg, 536, 680, 'Mandatory 6-digit email activation code sent via Brevo.', 11, 'medium', COLORS.zinc500, 368, 'CENTER');

  // ============================================================================
  // 09 MANDATORY 6-DIGIT EMAIL ACTIVATION
  // ============================================================================
  addRect(f09EmailActivate, 496, 120, 448, 650, COLORS.white, 24, COLORS.zinc200, 1);
  addRect(f09EmailActivate, 692, 160, 56, 56, COLORS.blueLight, 14);
  addText(f09EmailActivate, 692, 178, 'OTP', 14, 'extrabold', COLORS.blue, 56, 'CENTER');
  addText(f09EmailActivate, 536, 232, 'Verify Your Email to Activate Account', 19, 'extrabold', COLORS.zinc900, 368, 'CENTER');
  addText(f09EmailActivate, 536, 266, 'We sent a unique 6-digit confirmation code via Brevo to jgicanal@sorsu.edu.ph', 12, 'regular', COLORS.zinc500, 368, 'CENTER');

  addRect(f09EmailActivate, 536, 316, 368, 58, COLORS.emeraldLight, 12, COLORS.emerald, 1);
  addText(f09EmailActivate, 552, 326, 'Code Sent to Email', 11, 'bold', COLORS.emerald);
  addText(f09EmailActivate, 552, 344, 'Check your inbox and spam folder. Code expires in 15 minutes.', 11, 'regular', COLORS.zinc700);

  addText(f09EmailActivate, 536, 396, '6-Digit Confirmation Code *', 12, 'semibold', COLORS.zinc700);
  addRect(f09EmailActivate, 536, 424, 368, 58, COLORS.zinc50, 12, COLORS.blue, 1.5);
  addText(f09EmailActivate, 536, 441, '•   •   •   •   •   •', 20, 'bold', COLORS.zinc400, 368, 'CENTER');

  addText(f09EmailActivate, 536, 502, 'Didn\'t receive the email?', 11, 'regular', COLORS.zinc500);
  addText(f09EmailActivate, 764, 502, 'Resend in 30s', 11, 'semibold', COLORS.blue, 140, 'RIGHT');

  var btn09Activate = addButton(f09EmailActivate, 536, 548, 368, 48, 'Verify & Activate Account', COLORS.blue, COLORS.white, null, 12);
  var btn09Back = addButton(f09EmailActivate, 536, 610, 368, 42, '<- Back to Registration', COLORS.zinc100, COLORS.zinc700, null, 12);

  // ============================================================================
  // 10 VERIFIED BOARDING HOUSES (GRID VIEW + PERSISTENT FILTERS + RECENT + COMPARE BAR)
  // ============================================================================
  var nav10 = addNavbar(f10ListingsGrid, 'LISTINGS', 'STUDENT');
  addText(f10ListingsGrid, 72, 92, 'Verified Boarding Houses', 26, 'extrabold', COLORS.zinc900);
  addText(f10ListingsGrid, 72, 126, 'Browse personally inspected and approved student accommodations in Bulan, Sorsogon.', 12.5, 'regular', COLORS.zinc600);

  addRect(f10ListingsGrid, 1020, 96, 210, 42, COLORS.zinc200, 12);
  addButton(f10ListingsGrid, 1025, 100, 100, 34, 'Grid View', COLORS.maroon, COLORS.amberText, null, 8);
  var btn10MapView = addButton(f10ListingsGrid, 1126, 100, 98, 34, 'Map View', COLORS.zinc200, COLORS.zinc700, null, 8);
  addButton(f10ListingsGrid, 1244, 96, 124, 42, 'Favorites', COLORS.white, COLORS.zinc700, COLORS.zinc200, 12);

  // Left Sidebar: Recent Searches + Persistent Filters
  addRect(f10ListingsGrid, 72, 160, 300, 68, COLORS.white, 16, COLORS.zinc200, 1);
  addText(f10ListingsGrid, 90, 172, 'Recent Searches', 11, 'bold', COLORS.zinc800);
  addBadge(f10ListingsGrid, 90, 194, 'Zone VIII', COLORS.zinc100, COLORS.zinc700);
  addBadge(f10ListingsGrid, 176, 194, 'Wi-Fi', COLORS.zinc100, COLORS.zinc700);
  addBadge(f10ListingsGrid, 258, 194, '₱1,500', COLORS.zinc100, COLORS.zinc700);

  addRect(f10ListingsGrid, 72, 238, 300, 622, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f10ListingsGrid, 92, 256, 'Persistent Filters', 14, 'bold', COLORS.zinc900);
  addText(f10ListingsGrid, 290, 258, 'Reset All', 11, 'semibold', COLORS.maroon);
  addInput(f10ListingsGrid, 92, 286, 260, 48, 'Keyword / Name', 'Search name or street...', false);
  addInput(f10ListingsGrid, 92, 344, 260, 48, 'Proximity to SSU Campus', 'Within 500m (~5 mins walk)', false);
  addInput(f10ListingsGrid, 92, 402, 260, 48, 'Barangay / Zone', 'All Areas (Bulan, Sorsogon)', false);

  addText(f10ListingsGrid, 92, 462, 'Monthly Budget: ₱1,000 - ₱6,000', 11, 'bold', COLORS.maroon);
  addBadge(f10ListingsGrid, 92, 484, '< ₱2,500', COLORS.zinc100, COLORS.zinc700);
  addBadge(f10ListingsGrid, 178, 484, '₱2.5k-4k', COLORS.zinc100, COLORS.zinc700);
  addBadge(f10ListingsGrid, 268, 484, '₱4k+', COLORS.zinc100, COLORS.zinc700);
  addInput(f10ListingsGrid, 92, 518, 260, 46, 'Available Beds / Capacity', 'Any Bed Capacity', false);

  addText(f10ListingsGrid, 92, 574, 'Specific Amenities', 11, 'bold', COLORS.zinc700);
  var am10 = ['Wi-Fi', 'Water Included', 'Kitchen', 'Study Area', 'Aircon', 'Private Bath', 'Laundry', 'CCTV'];
  for (var a10 = 0; a10 < am10.length; a10++) {
    addBadge(f10ListingsGrid, 92 + (a10 % 2) * 134, 596 + Math.floor(a10 / 2) * 30, am10[a10], a10 < 2 ? COLORS.maroon : COLORS.zinc100, a10 < 2 ? COLORS.amberText : COLORS.zinc700);
  }
  addInput(f10ListingsGrid, 92, 726, 260, 46, 'Sort By', 'Recently Verified', false);
  addButton(f10ListingsGrid, 92, 788, 260, 42, 'Apply Persistent Filters', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 10);

  // Right Grid (3 ListingCards + Floating Compare Action Bar)
  addRect(f10ListingsGrid, 396, 160, 972, 48, COLORS.white, 14, COLORS.zinc200, 1);
  addText(f10ListingsGrid, 418, 177, 'Showing 3 verified boarding houses • Sorsogon State University – Bulan Campus Area', 12, 'semibold', COLORS.zinc700);

  var card10Data = [
    { name: 'Bulan Sunrise Dormitory & Bedspace', area: 'Zone VIII Poblacion', price: '1,500', fac1: 'Wi-Fi', fac2: 'Study Area', facCount: 5, compared: true, desc: '5 mins walk from SSU Campus. Submeters, CCTV & study area.' },
    { name: 'Collegiate Haven Private Room', area: 'Santa Remedios', price: '2,500', fac1: 'Aircon', fac2: 'Private Bath', facCount: 6, compared: true, desc: 'Quiet single/double rooms with private bathroom near Gate 2.' },
    { name: 'SSU Scholars Lodge & Boarding', area: 'Obrero, Bulan', price: '1,200', fac1: 'Water Included', fac2: 'CCTV Security', facCount: 4, compared: false, desc: 'Student-friendly lodging with reliable water and study hall.' }
  ];
  var btn10ViewFirst = null;
  for (var c10 = 0; c10 < 3; c10++) {
    var colX = 396 + c10 * 330;
    var vB = addListingCard(f10ListingsGrid, colX, 224, 312, 390, card10Data[c10]);
    if (c10 === 0) btn10ViewFirst = vB;
  }

  // Floating Compare Action Bar
  addRect(f10ListingsGrid, 540, 790, 560, 62, COLORS.zinc900, 18, COLORS.zinc700, 1);
  addText(f10ListingsGrid, 568, 813, 'Comparing 2 / 3 Boarding Houses', 12.5, 'bold', COLORS.white);
  var btn10CompareNow = addButton(f10ListingsGrid, 810, 802, 206, 38, 'View Side-by-Side Comparison', COLORS.amberBright, COLORS.maroon, null, 10);
  addButton(f10ListingsGrid, 1026, 802, 60, 38, 'Clear', COLORS.zinc800, COLORS.zinc300, null, 10);

  // ============================================================================
  // 11 VERIFIED LISTINGS (INTERACTIVE CAMPUS MAP VIEW - AllListingsMap.tsx)
  // ============================================================================
  var nav11 = addNavbar(f11ListingsMap, 'LISTINGS', 'STUDENT');
  addText(f11ListingsMap, 72, 92, 'Verified Boarding Houses — Map View', 26, 'extrabold', COLORS.zinc900);
  addRect(f11ListingsMap, 1020, 96, 210, 42, COLORS.zinc200, 12);
  var btn11GridView = addButton(f11ListingsMap, 1025, 100, 100, 34, 'Grid View', COLORS.zinc200, COLORS.zinc700, null, 8);
  addButton(f11ListingsMap, 1126, 100, 98, 34, 'Map View', COLORS.maroon, COLORS.amberText, null, 8);
  addButton(f11ListingsMap, 1244, 96, 124, 42, 'Favorites', COLORS.white, COLORS.zinc700, COLORS.zinc200, 12);

  // Map Canvas (OpenStreetMap & Leaflet simulation centered on SSU Bulan Gate)
  addRect(f11ListingsMap, 72, 160, 1296, 680, '#E8EFEA', 22, COLORS.zinc300, 1.5);
  // Stylized streets + SSU 500m radius zone
  addEllipse(f11ListingsMap, 448, 220, 540, 540, null, COLORS.maroon, 2);
  addRect(f11ListingsMap, 72, 480, 1296, 14, COLORS.white);
  addRect(f11ListingsMap, 680, 160, 14, 680, COLORS.white);
  addBadge(f11ListingsMap, 616, 466, 'SSU BULAN CAMPUS GATE (12.6712, 123.8721)', COLORS.maroon, COLORS.amberText, COLORS.amberBright);

  // Interactive Price Pins
  addBadge(f11ListingsMap, 500, 340, '₱1,500 • Bulan Sunrise Dorm', COLORS.emerald, COLORS.white);
  addBadge(f11ListingsMap, 860, 390, '₱2,500 • Collegiate Haven', COLORS.emerald, COLORS.white);
  addBadge(f11ListingsMap, 560, 620, '₱1,200 • SSU Scholars Lodge', COLORS.emerald, COLORS.white);

  // Floating Selected Pin Popup Card
  addRect(f11ListingsMap, 104, 210, 320, 210, COLORS.white, 18, COLORS.maroon, 1.5);
  addBadge(f11ListingsMap, 124, 228, 'VERIFIED • 5 MINS WALK', COLORS.emeraldLight, COLORS.emerald);
  addText(f11ListingsMap, 124, 264, 'Bulan Sunrise Dormitory & Bedspace', 14.5, 'extrabold', COLORS.zinc900, 280);
  addText(f11ListingsMap, 124, 304, 'Zone VIII Poblacion • ₱1,500 / month', 12, 'bold', COLORS.maroon);
  var btn11OpenDetail = addButton(f11ListingsMap, 124, 354, 280, 40, 'Inspect Property Details ->', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 10);

  // ============================================================================
  // 12 SIDE-BY-SIDE COMPARE & REPORT LISTING MODALS
  // ============================================================================
  addRect(f12CompareReport, 64, 96, 860, 710, COLORS.white, 24, COLORS.zinc200, 1);
  addText(f12CompareReport, 96, 126, 'Side-by-Side Boarding House Comparison', 20, 'extrabold', COLORS.zinc900);
  addText(f12CompareReport, 96, 156, 'Comparing 3 selected SSU Bulan Campus properties', 12, 'regular', COLORS.zinc500);
  var btn12Close = addButton(f12CompareReport, 816, 124, 80, 34, '✕ Close', COLORS.zinc100, COLORS.zinc700, null, 10);

  for (var cm = 0; cm < 3; cm++) {
    var cmx = 96 + cm * 268;
    addRect(f12CompareReport, cmx, 198, 250, 566, COLORS.zinc50, 16, COLORS.zinc200, 1);
    addRect(f12CompareReport, cmx + 14, 214, 222, 124, COLORS.zinc200, 12);
    addBadge(f12CompareReport, cmx + 24, 224, '₱' + card10Data[cm].price + '/mo', COLORS.maroon, COLORS.amberText);
    addText(f12CompareReport, cmx + 14, 352, card10Data[cm].name, 13, 'bold', COLORS.zinc900, 222);
    addText(f12CompareReport, cmx + 14, 396, card10Data[cm].area, 11, 'medium', COLORS.zinc500);
    addText(f12CompareReport, cmx + 14, 434, 'Status: VERIFIED\nOwner: SSU Verified Host\nCommute: ~5-7 mins walk', 11, 'medium', COLORS.zinc700, 222);
    addBadge(f12CompareReport, cmx + 14, 514, card10Data[cm].fac1, COLORS.white, COLORS.zinc800, COLORS.zinc200);
    addBadge(f12CompareReport, cmx + 14, 548, card10Data[cm].fac2, COLORS.white, COLORS.zinc800, COLORS.zinc200);
    addButton(f12CompareReport, cmx + 14, 698, 222, 38, 'View Details', COLORS.maroon, COLORS.amberText, null, 10);
  }

  // Right Modal: Report Boarding House Modal (ListingCard.tsx / ListingDetail.tsx)
  addRect(f12CompareReport, 956, 176, 420, 540, COLORS.white, 24, COLORS.zinc200, 1);
  addBadge(f12CompareReport, 984, 206, 'FLAG PROPERTY', COLORS.roseLight, COLORS.rose);
  addText(f12CompareReport, 984, 242, 'Report Inaccurate Listing', 18, 'extrabold', COLORS.zinc900);
  addText(f12CompareReport, 984, 270, 'Flag suspicious, inaccurate, or outdated info for Verifier review.', 11.5, 'regular', COLORS.zinc500, 360);
  addInput(f12CompareReport, 984, 316, 364, 56, 'Reason for Flagging', 'Inaccurate Price / Hidden Fees', false);
  addInput(f12CompareReport, 984, 388, 364, 140, 'Detailed Description & Notes', 'The owner asked for extra water fee not listed in posting.', false);
  var btn12Cancel = addButton(f12CompareReport, 984, 558, 174, 42, 'Cancel', COLORS.zinc100, COLORS.zinc700, null, 10);
  addButton(f12CompareReport, 1174, 558, 174, 42, 'Submit Report', COLORS.rose, COLORS.white, null, 10);

  // ============================================================================
  // 13 LISTING DETAIL: OVERVIEW & FACILITIES
  // ============================================================================
  var nav13 = addNavbar(f13DetailOverview, 'LISTINGS', 'STUDENT');
  var btn13Back = addButton(f13DetailOverview, 72, 88, 184, 32, '<- Back to Verified Listings', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);
  addButton(f13DetailOverview, 820, 88, 84, 32, 'Facebook', COLORS.fbBlue, COLORS.white, null, 8);
  addButton(f13DetailOverview, 912, 88, 88, 32, 'Messenger', COLORS.msgBlue, COLORS.white, null, 8);
  addButton(f13DetailOverview, 1008, 88, 84, 32, 'Copy Link', COLORS.zinc200, COLORS.zinc800, null, 8);
  var btn13Print = addButton(f13DetailOverview, 1100, 88, 96, 32, 'Print Record', COLORS.zinc800, COLORS.amberText, null, 8);
  var btn13Report = addButton(f13DetailOverview, 1204, 88, 76, 32, 'Report', COLORS.white, COLORS.rose, '#FECDD3', 8);
  addButton(f13DetailOverview, 1288, 88, 80, 32, 'Save', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);

  // Photo Carousel + Thumbnails
  addRect(f13DetailOverview, 72, 134, 820, 260, COLORS.zinc200, 20);
  addBadge(f13DetailOverview, 94, 154, 'VERIFIED PROPERTY', COLORS.emerald, COLORS.white);
  var btn13Lightbox = addButton(f13DetailOverview, 676, 344, 196, 34, 'Expand Lightbox (3) ↗', COLORS.zinc900, COLORS.white, null, 10);

  // Tabs Bar
  addRect(f13DetailOverview, 72, 408, 820, 44, COLORS.white, 12, COLORS.zinc200, 1);
  addButton(f13DetailOverview, 84, 414, 180, 32, 'Overview & Facilities', COLORS.maroon, COLORS.amberText, null, 8);
  var tab13Nearby = addButton(f13DetailOverview, 276, 414, 180, 32, 'Nearby & 500m Map', COLORS.white, COLORS.zinc600, null, 8);
  var tab13Reviews = addButton(f13DetailOverview, 468, 414, 180, 32, 'Reviews & Ratings', COLORS.white, COLORS.zinc600, null, 8);

  // Content Card
  addRect(f13DetailOverview, 72, 464, 820, 404, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f13DetailOverview, 98, 484, 'Bulan Sunrise Dormitory & Bedspace', 23, 'extrabold', COLORS.zinc900, 560);
  addText(f13DetailOverview, 690, 484, '₱1,500 / mo', 22, 'extrabold', COLORS.maroon, 176, 'RIGHT');
  addText(f13DetailOverview, 98, 518, 'Zone VIII Poblacion (Barangay 8 - Loyo), Bulan, Sorsogon', 12, 'semibold', COLORS.zinc600);
  addText(f13DetailOverview, 98, 550, 'Peaceful boarding house located 5 minutes walk from SSU Bulan Campus. Features study rooms, reliable Wi-Fi, own electric submeters, and 24/7 perimeter CCTV.', 12.5, 'regular', COLORS.zinc700, 768);

  addText(f13DetailOverview, 98, 610, 'Facilities & Amenities', 13, 'bold', COLORS.zinc900);
  var f13Ams = ['Wi-Fi', 'Water Included', 'Study Area', 'CCTV Security', 'Laundry Area'];
  for (var f13i = 0; f13i < f13Ams.length; f13i++) {
    addBadge(f13DetailOverview, 98 + f13i * 144, 636, '[OK] ' + f13Ams[f13i], COLORS.zinc50, COLORS.zinc800, COLORS.zinc200);
  }

  addRect(f13DetailOverview, 98, 684, 768, 156, COLORS.amberLight, 16, COLORS.amberBright, 1);
  addText(f13DetailOverview, 120, 702, 'Official Team Verification Record (Engr. Technologia)', 13, 'bold', COLORS.maroon);
  addBadge(f13DetailOverview, 120, 734, 'Price Verified (Yes)', COLORS.white, COLORS.maroon, COLORS.amberBright);
  addBadge(f13DetailOverview, 300, 734, 'Photos Inspected (Yes)', COLORS.white, COLORS.maroon, COLORS.amberBright);
  addBadge(f13DetailOverview, 500, 734, 'Availability Checked (Yes)', COLORS.white, COLORS.maroon, COLORS.amberBright);
  addText(f13DetailOverview, 120, 780, 'Verifier Notes: Verified student rates match published amount; fire exits and water supply checked.', 11.5, 'regular', COLORS.zinc700, 720);

  // Right Sticky Owner & Inquiry Card
  addRect(f13DetailOverview, 924, 134, 444, 620, COLORS.white, 22, COLORS.zinc200, 1);
  addText(f13DetailOverview, 954, 160, 'OWNER / AGENT INFO', 11, 'bold', COLORS.maroon);
  addText(f13DetailOverview, 954, 184, 'Aling Maria Gicanal', 18, 'bold', COLORS.zinc900);
  addText(f13DetailOverview, 954, 212, 'Mobile: 09123456789', 12, 'regular', COLORS.zinc600);
  var btn13Chat = addButton(f13DetailOverview, 954, 250, 384, 42, 'Open In-App Chat & Schedule Viewing', COLORS.amberBright, COLORS.zinc950, null, 10);
  addButton(f13DetailOverview, 954, 304, 384, 40, 'Contact via Facebook Messenger', COLORS.msgBlue, COLORS.white, null, 10);
  addText(f13DetailOverview, 954, 368, 'SEND INQUIRY TO OWNER\'S EMAIL', 11, 'bold', COLORS.zinc800);
  addInput(f13DetailOverview, 954, 394, 384, 50, 'Your Name', 'John Gicanal', false);
  addInput(f13DetailOverview, 954, 456, 384, 50, 'Your Email', 'jgicanal@sorsu.edu.ph', false);
  addInput(f13DetailOverview, 954, 518, 384, 104, 'Pre-filled Inquiry Message', 'Hello Aling Maria, I am interested in Bulan Sunrise Dormitory (₱1,500/mo)...', false);
  addButton(f13DetailOverview, 954, 640, 384, 44, 'Send Inquiry Email', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // ============================================================================
  // 14 LISTING DETAIL: NEARBY & 500M SSU MAP TAB
  // ============================================================================
  var nav14 = addNavbar(f14DetailNearby, 'LISTINGS', 'STUDENT');
  var btn14Back = addButton(f14DetailNearby, 72, 88, 184, 32, '<- Back to Overview Tab', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);
  addRect(f14DetailNearby, 72, 134, 1296, 44, COLORS.white, 12, COLORS.zinc200, 1);
  var tab14Overview = addButton(f14DetailNearby, 84, 140, 180, 32, 'Overview & Facilities', COLORS.white, COLORS.zinc600, null, 8);
  addButton(f14DetailNearby, 276, 140, 180, 32, 'Nearby & 500m Map', COLORS.maroon, COLORS.amberText, null, 8);
  var tab14Reviews = addButton(f14DetailNearby, 468, 140, 180, 32, 'Reviews & Ratings', COLORS.white, COLORS.zinc600, null, 8);

  addRect(f14DetailNearby, 72, 196, 1296, 180, COLORS.amberLight, 20, COLORS.amberBright, 1);
  addText(f14DetailNearby, 104, 218, 'SSU Bulan Campus Walking & Commute Estimates (500m Radius Zone)', 16, 'extrabold', COLORS.maroon);
  var commCards = [
    { l: 'DISTANCE', v: '0.35 km from Gate', bg: COLORS.blueLight, c: COLORS.blue },
    { l: 'WALKING TIME', v: '~5 mins walk', bg: COLORS.emeraldLight, c: COLORS.emerald },
    { l: 'TRICYCLE COMMUTE', v: '~2 mins ride', bg: COLORS.amberSoft, c: COLORS.amber }
  ];
  for (var cc = 0; cc < 3; cc++) {
    addRect(f14DetailNearby, 104 + cc * 416, 260, 392, 82, COLORS.white, 14, COLORS.amberBright, 1);
    addText(f14DetailNearby, 124 + cc * 416, 278, commCards[cc].l, 10, 'bold', COLORS.zinc500);
    addText(f14DetailNearby, 124 + cc * 416, 302, commCards[cc].v, 18, 'extrabold', commCards[cc].c);
  }

  addRect(f14DetailNearby, 72, 396, 1296, 456, '#E8EFEA', 22, COLORS.zinc300, 1);
  addEllipse(f14DetailNearby, 490, 444, 460, 360, null, COLORS.maroon, 2);
  addBadge(f14DetailNearby, 610, 612, 'SSU BULAN GATE', COLORS.maroon, COLORS.amberText, COLORS.amberBright);
  addBadge(f14DetailNearby, 820, 520, 'Bulan Sunrise Dormitory (350m walk)', COLORS.emerald, COLORS.white);

  // ============================================================================
  // 15 LISTING DETAIL: STUDENT REVIEWS & RATINGS TAB
  // ============================================================================
  var nav15 = addNavbar(f15DetailReviews, 'LISTINGS', 'STUDENT');
  var btn15Back = addButton(f15DetailReviews, 72, 88, 184, 32, '<- Back to Overview Tab', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);
  addRect(f15DetailReviews, 72, 134, 1296, 44, COLORS.white, 12, COLORS.zinc200, 1);
  var tab15Overview = addButton(f15DetailReviews, 84, 140, 180, 32, 'Overview & Facilities', COLORS.white, COLORS.zinc600, null, 8);
  var tab15Nearby = addButton(f15DetailReviews, 276, 140, 180, 32, 'Nearby & 500m Map', COLORS.white, COLORS.zinc600, null, 8);
  addButton(f15DetailReviews, 468, 140, 180, 32, 'Reviews & Ratings', COLORS.maroon, COLORS.amberText, null, 8);

  addRect(f15DetailReviews, 72, 196, 1296, 656, COLORS.white, 22, COLORS.zinc200, 1);
  addText(f15DetailReviews, 108, 226, 'Student Reviews & Safety Ratings (2)', 20, 'extrabold', COLORS.zinc900);
  addText(f15DetailReviews, 108, 256, 'Verified feedback from SSU Bulan students on safety, cleanliness, and landlord responsiveness.', 12, 'regular', COLORS.zinc500);
  addBadge(f15DetailReviews, 1140, 228, '4.5 ★ Overall Score', COLORS.amberLight, COLORS.maroon, COLORS.amberBright);

  var revSubs = [
    { k: 'Safety & Security', v: '4.5 / 5.0', c: COLORS.emerald },
    { k: 'Cleanliness', v: '4.5 / 5.0', c: COLORS.blue },
    { k: 'Responsiveness', v: '5.0 / 5.0', c: COLORS.maroon }
  ];
  for (var rs = 0; rs < 3; rs++) {
    addRect(f15DetailReviews, 108 + rs * 412, 296, 392, 74, COLORS.zinc50, 14, COLORS.zinc200, 1);
    addText(f15DetailReviews, 128 + rs * 412, 312, revSubs[rs].k, 11, 'medium', COLORS.zinc500);
    addText(f15DetailReviews, 128 + rs * 412, 334, revSubs[rs].v, 16, 'extrabold', revSubs[rs].c);
  }

  addRect(f15DetailReviews, 108, 392, 620, 196, COLORS.zinc50, 16, COLORS.zinc200, 1);
  addText(f15DetailReviews, 130, 412, 'Maria Clara (Education Major) • 5.0 ★', 13, 'bold', COLORS.zinc900);
  addText(f15DetailReviews, 130, 442, 'Very quiet and peaceful environment, perfect for studying. Walking distance to SSU Bulan Campus gate 2!', 12, 'regular', COLORS.zinc700, 576);
  addRect(f15DetailReviews, 108, 606, 620, 180, COLORS.zinc50, 16, COLORS.zinc200, 1);
  addText(f15DetailReviews, 130, 626, 'Juan Dela Cruz (BSIT) • 4.0 ★', 13, 'bold', COLORS.zinc900);
  addText(f15DetailReviews, 130, 656, 'Stable Wi-Fi and dependable water supply. Owner is very accommodating to student inquiries.', 12, 'regular', COLORS.zinc700, 576);

  addRect(f15DetailReviews, 760, 392, 572, 394, COLORS.zinc50, 16, COLORS.zinc200, 1);
  addText(f15DetailReviews, 786, 416, 'Write a Student Review', 15, 'bold', COLORS.zinc900);
  addInput(f15DetailReviews, 786, 452, 520, 52, 'Ratings (Overall / Safety / Cleanliness)', '★★★★★  5 / 5 Stars', false);
  addInput(f15DetailReviews, 786, 520, 520, 160, 'Your Student Experience', 'Share cleanliness, Wi-Fi reliability, curfew & landlord notes...', false);
  addButton(f15DetailReviews, 786, 706, 520, 46, 'Submit Verified Review', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // ============================================================================
  // 16 PRINT VERIFICATION RECORD & PHOTO LIGHTBOX MODALS
  // ============================================================================
  addRect(f16PrintLightbox, 72, 86, 640, 728, COLORS.white, 22, COLORS.zinc200, 1);
  addText(f16PrintLightbox, 104, 114, 'Official Boarding House Print Summary', 17, 'extrabold', COLORS.zinc900);
  addButton(f16PrintLightbox, 470, 110, 130, 34, 'Print / Save PDF', COLORS.maroon, COLORS.amberText, null, 8);
  var btn16Close = addButton(f16PrintLightbox, 610, 110, 70, 34, 'Close', COLORS.zinc200, COLORS.zinc800, null, 8);

  addText(f16PrintLightbox, 104, 174, 'SORSOGON STATE UNIVERSITY – BULAN CAMPUS', 16, 'extrabold', COLORS.maroon, 576, 'CENTER');
  addText(f16PrintLightbox, 104, 200, 'BOARDING HOUSE VERIFICATION & ACCREDITATION RECORD', 11, 'bold', COLORS.zinc500, 576, 'CENTER');
  addRect(f16PrintLightbox, 104, 232, 576, 2, COLORS.maroon);
  addText(f16PrintLightbox, 104, 254, 'Property Name: Bulan Sunrise Dormitory & Bedspace\nMonthly Rent: ₱1,500 / month\nAddress: Zone VIII Poblacion (Barangay 8 - Loyo), Bulan\nStatus: VERIFIED (Checked Oct 2026)\nOwner: Aling Maria Gicanal • 09123456789', 12.5, 'medium', COLORS.zinc800, 576);
  addRect(f16PrintLightbox, 104, 414, 576, 120, COLORS.zinc50, 12, COLORS.zinc200, 1);
  addText(f16PrintLightbox, 124, 434, 'Official Inspection Checklist:\n• Price Checked: Yes\n• Photos Inspected: Yes\n• Availability Confirmed: Yes', 12, 'semibold', COLORS.zinc800, 536);

  // Right Modal: Fullscreen Photo Lightbox
  addRect(f16PrintLightbox, 744, 140, 624, 620, COLORS.zinc950, 24, COLORS.zinc700, 1);
  addBadge(f16PrintLightbox, 772, 168, 'Photo 1 of 3', COLORS.zinc800, COLORS.white, COLORS.zinc600);
  var btn16CloseLb = addButton(f16PrintLightbox, 1252, 164, 88, 32, '✕ Close', COLORS.zinc800, COLORS.white, COLORS.zinc600, 8);
  addRect(f16PrintLightbox, 796, 224, 520, 380, COLORS.zinc800, 16, COLORS.zinc700, 1);
  addText(f16PrintLightbox, 796, 404, 'Fullscreen Boarding Room Gallery Preview', 14, 'bold', COLORS.zinc400, 520, 'CENTER');
  for (var th = 0; th < 3; th++) {
    addRect(f16PrintLightbox, 926 + th * 92, 636, 78, 56, COLORS.zinc700, 10, th === 0 ? COLORS.amberBright : COLORS.zinc600, th === 0 ? 2 : 1);
  }

  // ============================================================================
  // 17 MESSAGES & SCHEDULE BOARDING HOUSE VIEWING (Messages.tsx)
  // ============================================================================
  var nav17 = addNavbar(f17Messages, 'MESSAGES', 'STUDENT');
  var btn17Back = addButton(f17Messages, 72, 92, 130, 32, '<- Back to Home', COLORS.bg, COLORS.zinc600, null, 8);
  addBadge(f17Messages, 1120, 94, 'Role: STUDENT (John Gicanal)', COLORS.amberSoft, COLORS.maroon, COLORS.amberBright);

  addRect(f17Messages, 72, 142, 1296, 690, COLORS.white, 20, COLORS.zinc200, 1);
  addRect(f17Messages, 72, 142, 390, 690, COLORS.zinc50, 20, COLORS.zinc200, 1);
  addText(f17Messages, 96, 162, 'Messages & Viewings', 16, 'bold', COLORS.zinc900);
  addRect(f17Messages, 72, 212, 390, 104, COLORS.amberLight, 0, COLORS.zinc200, 1);
  addRect(f17Messages, 72, 212, 4, 104, COLORS.maroon);
  addText(f17Messages, 96, 228, 'Bulan Sunrise Dormitory', 13, 'bold', COLORS.zinc900);
  addText(f17Messages, 96, 250, 'You: Requested viewing for Nov 20...', 11, 'regular', COLORS.zinc600);
  addBadge(f17Messages, 96, 276, 'Viewing: Nov 20 (PENDING)', COLORS.white, COLORS.maroon, COLORS.amberBright);

  // Active Chat + Embedded Schedule Viewing Modal Preview
  addText(f17Messages, 490, 160, 'Bulan Sunrise Dormitory & Bedspace • Aling Maria Gicanal', 15, 'extrabold', COLORS.zinc900);
  addButton(f17Messages, 1080, 156, 146, 36, 'Schedule Viewing', COLORS.amberLight, COLORS.maroon, COLORS.amberBright, 10);
  var btn17ViewList = addButton(f17Messages, 1236, 156, 110, 36, 'View Listing', COLORS.zinc100, COLORS.zinc700, null, 10);

  addRect(f17Messages, 660, 224, 676, 106, COLORS.maroon, 16);
  addText(f17Messages, 682, 240, 'Hello Aling Maria! Can I inspect the bedspace tomorrow at 2:00 PM?', 12, 'medium', COLORS.amberText, 632);
  addText(f17Messages, 682, 278, 'Viewing Appointment: Nov 20, 2:00 PM • Status: PENDING  (Owner: Accept / Decline)', 11, 'bold', COLORS.white);

  // Embedded Schedule Viewing Card
  addRect(f17Messages, 504, 366, 460, 340, COLORS.white, 18, COLORS.amberBright, 1.5);
  addText(f17Messages, 530, 390, 'Schedule Boarding House Viewing', 15, 'bold', COLORS.maroon);
  addInput(f17Messages, 530, 428, 408, 52, 'Proposed Date & Time', '2026-11-20 14:00', false);
  addInput(f17Messages, 530, 494, 408, 94, 'Message / Notes', 'I would like to inspect the room facilities and discuss monthly rates.', false);
  addButton(f17Messages, 530, 608, 408, 42, 'Send Viewing Appointment Request', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 10);

  // Chat Composer Bar
  addRect(f17Messages, 486, 756, 860, 56, COLORS.zinc50, 12, COLORS.zinc200, 1);
  addText(f17Messages, 508, 777, 'Type your message to discuss details or ask questions...', 12, 'regular', COLORS.zinc400);
  addButton(f17Messages, 1228, 764, 108, 40, 'Send', COLORS.maroon, COLORS.amberText, null, 10);

  // ============================================================================
  // 18 USER PROFILE & ROLE DESIGNATION (Profile.tsx)
  // ============================================================================
  var nav18 = addNavbar(f18Profile, '', 'STUDENT');
  var btn18Back = addButton(f18Profile, 380, 102, 130, 32, '<- Back to Home', COLORS.bg, COLORS.zinc600, null, 8);
  addRect(f18Profile, 380, 146, 680, 680, COLORS.white, 20, COLORS.zinc200, 1);
  addEllipse(f18Profile, 416, 178, 84, 84, COLORS.zinc200, COLORS.maroon, 2);
  addText(f18Profile, 416, 210, 'JG', 24, 'extrabold', COLORS.maroon, 84, 'CENTER');
  addBadge(f18Profile, 520, 184, 'Student Seeker', COLORS.amberSoft, COLORS.maroon, COLORS.amberBright);
  addText(f18Profile, 520, 216, 'John Gicanal', 20, 'extrabold', COLORS.zinc900);
  addText(f18Profile, 520, 244, 'jgicanal@sorsu.edu.ph', 12, 'regular', COLORS.zinc500);

  addRect(f18Profile, 416, 286, 608, 434, COLORS.zinc50, 18, COLORS.zinc200, 1);
  addText(f18Profile, 440, 308, 'PROFILE INFORMATION & ROLE DESIGNATION', 12, 'bold', COLORS.zinc900);
  addInput(f18Profile, 440, 340, 560, 54, 'Display Name *', 'John Gicanal', false);
  addInput(f18Profile, 440, 410, 272, 54, 'Email Address *', 'jgicanal@sorsu.edu.ph', false);
  addInput(f18Profile, 728, 410, 272, 54, 'Contact Number *', '09123456789', false);
  addInput(f18Profile, 440, 480, 560, 54, 'Active Role & Permission (Session Locked)', 'Student Seeker', false);
  addText(f18Profile, 440, 554, 'Upload Photo or Choose a Preset Avatar:', 11, 'semibold', COLORS.zinc600);
  for (var av18 = 0; av18 < 4; av18++) {
    addRect(f18Profile, 440 + av18 * 60, 582, 48, 48, COLORS.zinc200, 12, av18 === 0 ? COLORS.maroon : COLORS.zinc300, av18 === 0 ? 2 : 1);
    addText(f18Profile, 440 + av18 * 60, 598, 'Av' + (av18 + 1), 11, 'bold', COLORS.zinc600, 48, 'CENTER');
  }
  addButton(f18Profile, 416, 744, 608, 46, 'Save Profile Changes', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // ============================================================================
  // 19 OWNER SIGN IN & OWNER REGISTRATION (OwnerLogin.tsx)
  // ============================================================================
  var btn19Back = addButton(f19OwnerAuth, 140, 36, 190, 32, '<- Back to Portal Selection', COLORS.bg, COLORS.zinc500, null, 8);
  // Left Card: Owner Sign In
  addRect(f19OwnerAuth, 140, 84, 520, 760, COLORS.white, 24, COLORS.zinc200, 1);
  addRect(f19OwnerAuth, 372, 114, 56, 56, COLORS.amberLight, 14);
  addText(f19OwnerAuth, 372, 132, 'OWN', 14, 'extrabold', COLORS.amber, 56, 'CENTER');
  addText(f19OwnerAuth, 180, 182, 'Boarding House Owner Sign In', 21, 'extrabold', COLORS.zinc900, 440, 'CENTER');
  addRect(f19OwnerAuth, 180, 224, 440, 40, COLORS.zinc100, 10);
  addButton(f19OwnerAuth, 184, 228, 214, 32, 'Sign In', COLORS.white, COLORS.amber, null, 8);
  addButton(f19OwnerAuth, 402, 228, 214, 32, 'Create Account', COLORS.zinc100, COLORS.zinc500, null, 8);
  var btn19Google = addButton(f19OwnerAuth, 180, 282, 440, 44, 'G  Sign in with Google', COLORS.white, COLORS.zinc700, COLORS.zinc300, 12);
  addInput(f19OwnerAuth, 180, 348, 440, 56, 'Owner Email Address', 'maria@bulanowner.com', false);
  var btn19Forgot = addButton(f19OwnerAuth, 486, 414, 134, 24, 'Forgot Password?', COLORS.white, COLORS.amber, null, 6);
  addInput(f19OwnerAuth, 180, 442, 440, 56, 'Password (min 6 chars)', '••••••••••', true);
  var btn19SignIn = addButton(f19OwnerAuth, 180, 526, 440, 46, 'Sign In as Owner -> /submit', COLORS.amber, COLORS.white, null, 12);
  addText(f19OwnerAuth, 180, 592, 'Reset Demo Owner Credentials', 11, 'semibold', COLORS.amber, 440, 'CENTER');

  // Right Card: Owner Registration + Password Strength Meter
  addRect(f19OwnerAuth, 780, 84, 520, 760, COLORS.white, 24, COLORS.zinc200, 1);
  addText(f19OwnerAuth, 820, 114, 'Owner Registration (Mode: Create Account)', 20, 'extrabold', COLORS.zinc900, 440, 'CENTER');
  addInput(f19OwnerAuth, 820, 158, 440, 50, 'Landlord Full Name', 'Aling Maria Gicanal', false);
  addInput(f19OwnerAuth, 820, 218, 440, 50, 'Mobile Number (e.g. 09123456789)', '09123456789', false);
  addInput(f19OwnerAuth, 820, 278, 440, 50, 'Owner Email Address', 'maria@bulanowner.com', false);
  addInput(f19OwnerAuth, 820, 338, 440, 50, 'Password (min 8 chars, number & symbol)', 'OwnerPass@2026!', true);
  addPasswordMeter(f19OwnerAuth, 820, 398, 440);
  addInput(f19OwnerAuth, 820, 530, 440, 50, 'Confirm Password', 'OwnerPass@2026!', true);
  var btn19CreateOwner = addButton(f19OwnerAuth, 820, 598, 440, 46, 'Create Owner Account -> Email OTP', COLORS.amber, COLORS.white, null, 12);

  // ============================================================================
  // 20 SUBMIT BOARDING HOUSE & OWNER BANNER (SubmitListing.tsx + OwnerBanner.tsx)
  // ============================================================================
  var nav20 = addNavbar(f20OwnerSubmit, 'SUBMIT', 'OWNER');
  addRect(f20OwnerSubmit, 140, 88, 1160, 622, COLORS.white, 20, COLORS.zinc200, 1);
  addBadge(f20OwnerSubmit, 176, 112, 'SSU Bulan Campus Verifier Submission', COLORS.amberLight, COLORS.maroon, COLORS.amberBright);
  addText(f20OwnerSubmit, 176, 146, 'Submit Boarding House Listing', 24, 'extrabold', COLORS.zinc900);
  addText(f20OwnerSubmit, 176, 178, 'New submissions receive AWAITING_VERIFICATION status until personally inspected by our campus team.', 12, 'regular', COLORS.zinc600);

  addInput(f20OwnerSubmit, 176, 212, 530, 52, '1. Owner / Manager Full Name *', 'Aling Maria Gicanal', false);
  addInput(f20OwnerSubmit, 730, 212, 534, 52, 'Contact Number (Mobile) *', '09123456789', false);
  addInput(f20OwnerSubmit, 176, 276, 530, 52, '2. Boarding House / Dormitory Name *', 'Gicanal Annex Dormitory', false);
  addInput(f20OwnerSubmit, 730, 276, 534, 52, 'Monthly Rental Price (PHP) *', '1800', false);
  addInput(f20OwnerSubmit, 176, 340, 530, 52, 'Complete Address / Zone in Bulan *', 'Zone VIII Poblacion (Barangay 8 - Loyo), Bulan, Sorsogon', false);
  addInput(f20OwnerSubmit, 730, 340, 534, 52, 'Facebook Messenger URL (Optional)', 'https://m.me/alingmaria.bulan', false);
  addInput(f20OwnerSubmit, 176, 404, 1088, 72, 'Description & Curfew Rules', 'Newly constructed student rooms 4 minutes walk from SSU Bulan Campus.', false);

  addText(f20OwnerSubmit, 176, 490, '3. Facilities & Amenities (All 9 Selectable)', 12, 'bold', COLORS.zinc700);
  var facs20 = ['Wi-Fi', 'Water Included', 'Kitchen Access', 'Study Area', 'Aircon', 'Private Bath', 'Laundry Area', 'CCTV Security', 'Bicycle Parking'];
  for (var f2i = 0; f2i < facs20.length; f2i++) {
    addBadge(f20OwnerSubmit, 176 + f2i * 120, 514, facs20[f2i], f2i < 3 ? COLORS.amberLight : COLORS.zinc100, f2i < 3 ? COLORS.maroon : COLORS.zinc600);
  }
  addInput(f20OwnerSubmit, 176, 554, 1088, 48, 'Room Photo URLs', 'https://.../gicanal-room-1.jpg', false);
  var btn20Submit = addButton(f20OwnerSubmit, 176, 622, 1088, 48, 'Submit Boarding House for Campus Verification', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);

  // Exact OwnerBanner at bottom
  addRect(f20OwnerSubmit, 0, 736, W, 164, COLORS.maroonHero);
  addRect(f20OwnerSubmit, 0, 736, W, 3, COLORS.amberBright);
  addBadge(f20OwnerSubmit, 590, 756, 'Partner with SSU Bulan Housing Directory', COLORS.maroonDeep, COLORS.amberText, COLORS.amberBright);
  addText(f20OwnerSubmit, 72, 792, 'Are You a Boarding House Owner in Bulan?', 24, 'extrabold', COLORS.white, 1296, 'CENTER');
  addButton(f20OwnerSubmit, 595, 836, 250, 42, 'Add Boarding House Now ->', COLORS.amberBright, COLORS.maroon, null, 12);

  // ============================================================================
  // 21 ADMIN & VERIFIER PORTAL SIGN IN (VerifierLogin.tsx)
  // ============================================================================
  var btn21Back = addButton(f21VerifierLogin, 496, 42, 190, 32, '<- Back to Portal Selection', COLORS.bg, COLORS.zinc500, null, 8);
  addSsuSeal(f21VerifierLogin, 688, 92, 64);
  addText(f21VerifierLogin, 496, 170, 'Admin & Verifier Portal', 28, 'extrabold', COLORS.zinc950, 448, 'CENTER');
  addText(f21VerifierLogin, 496, 206, 'Sign in with Google or use pre-filled demo credentials.', 12, 'regular', COLORS.zinc600, 448, 'CENTER');

  addRect(f21VerifierLogin, 496, 246, 448, 540, COLORS.white, 24, COLORS.zinc200, 1);
  var btn21Google = addButton(f21VerifierLogin, 536, 286, 368, 44, 'G  Sign in with Google', COLORS.white, COLORS.zinc700, COLORS.zinc300, 12);
  addText(f21VerifierLogin, 536, 348, '---------- OR PRE-FILLED DEMO ACCOUNT ----------', 10, 'bold', COLORS.zinc400, 368, 'CENTER');
  addInput(f21VerifierLogin, 536, 376, 368, 56, 'University Verifier Email', 'verifier@sorsu.edu.ph', false);
  var btn21Forgot = addButton(f21VerifierLogin, 770, 444, 134, 24, 'Forgot Password?', COLORS.white, COLORS.maroon, null, 6);
  addInput(f21VerifierLogin, 536, 472, 368, 56, 'Security Passcode', '••••••••••', true);
  var btn21Submit = addButton(f21VerifierLogin, 536, 554, 368, 48, 'Access Inspection Dashboard', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);
  addText(f21VerifierLogin, 536, 622, 'Reset Demo Admin Credentials', 11, 'semibold', COLORS.maroon, 368, 'CENTER');

  // ============================================================================
  // 22 VERIFIER DASHBOARD: STATS & ANALYTICS TAB (VerifierDashboard.tsx)
  // ============================================================================
  var nav22 = addNavbar(f22VerifierAnalytics, '', 'VERIFIER');
  addRect(f22VerifierAnalytics, 72, 92, 1296, 84, COLORS.white, 18, COLORS.zinc200, 1);
  addSsuSeal(f22VerifierAnalytics, 96, 110, 48);
  addText(f22VerifierAnalytics, 158, 112, 'Admin & Verifier Dashboard', 19, 'extrabold', COLORS.zinc900);
  addBadge(f22VerifierAnalytics, 422, 111, 'SSU Bulan Campus', COLORS.amberSoft, COLORS.maroon, COLORS.amberBright);
  addText(f22VerifierAnalytics, 158, 140, 'Welcome back, Engr. Technologia — Oversight & Analytics Portal', 12, 'regular', COLORS.zinc500);
  addButton(f22VerifierAnalytics, 1106, 116, 122, 36, 'Refresh Data', COLORS.zinc100, COLORS.zinc700, null, 8);
  var btn22SignOut = addButton(f22VerifierAnalytics, 1240, 116, 104, 36, 'Sign Out', COLORS.roseLight, COLORS.rose, null, 8);

  var dashStats22 = [
    { l: 'PENDING', v: '1', s: 'Needs review', c: COLORS.amber },
    { l: 'VERIFIED', v: '3', s: 'Active public', c: COLORS.emerald },
    { l: 'REJECTED', v: '1', s: 'Needs correction', c: COLORS.rose },
    { l: 'RESERVED', v: '0', s: 'Held by student', c: COLORS.maroon },
    { l: 'TAKEN', v: '0', s: 'Fully occupied', c: COLORS.zinc700 },
    { l: 'INQUIRIES', v: '14', s: 'Student inquiries', c: COLORS.zinc600 }
  ];
  for (var ds22 = 0; ds22 < dashStats22.length; ds22++) {
    var dx22 = 72 + ds22 * 220;
    addRect(f22VerifierAnalytics, dx22, 194, 196, 98, COLORS.white, 16, COLORS.zinc200, 1);
    addText(f22VerifierAnalytics, dx22 + 18, 210, dashStats22[ds22].l, 10, 'bold', dashStats22[ds22].c);
    addText(f22VerifierAnalytics, dx22 + 18, 232, dashStats22[ds22].v, 26, 'extrabold', COLORS.zinc900);
    addText(f22VerifierAnalytics, dx22 + 18, 266, dashStats22[ds22].s, 10, 'regular', COLORS.zinc400);
  }

  addRect(f22VerifierAnalytics, 72, 308, 1296, 56, COLORS.white, 16, COLORS.zinc200, 1);
  addButton(f22VerifierAnalytics, 92, 318, 250, 36, 'Admin Analytics & Visualizations', COLORS.maroon, COLORS.amberText, null, 8);
  var tab22Pending = addButton(f22VerifierAnalytics, 354, 318, 210, 36, 'Pending Submissions (1)', COLORS.zinc100, COLORS.zinc700, null, 8);
  addButton(f22VerifierAnalytics, 576, 318, 150, 36, 'All Listings (5)', COLORS.zinc100, COLORS.zinc700, null, 8);
  var tab22Reports = addButton(f22VerifierAnalytics, 738, 318, 168, 36, 'Student Reports (1)', COLORS.zinc100, COLORS.zinc700, null, 8);

  // 3 Recharts Analytics Cards (Registration Trends, Status Bar Chart, Cumulative User Growth)
  addRect(f22VerifierAnalytics, 72, 382, 636, 240, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f22VerifierAnalytics, 96, 402, 'Registration Trends (Students vs Owners)', 14, 'bold', COLORS.zinc900);
  addRect(f22VerifierAnalytics, 96, 438, 588, 160, COLORS.zinc50, 12, COLORS.zinc200, 1);
  for (var m22 = 0; m22 < 6; m22++) {
    var bh22 = 38 + m22 * 18;
    addRect(f22VerifierAnalytics, 136 + m22 * 90, 580 - bh22, 24, bh22, COLORS.blue, 4);
    addRect(f22VerifierAnalytics, 164 + m22 * 90, 580 - Math.round(bh22 * 0.45), 24, Math.round(bh22 * 0.45), COLORS.maroon, 4);
  }

  addRect(f22VerifierAnalytics, 732, 382, 636, 240, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f22VerifierAnalytics, 756, 402, 'Total Active Listings by Status', 14, 'bold', COLORS.zinc900);
  addRect(f22VerifierAnalytics, 756, 438, 588, 160, COLORS.zinc50, 12, COLORS.zinc200, 1);
  var bars22 = [
    { h: 50, c: COLORS.amberBright },
    { h: 120, c: COLORS.emerald },
    { h: 25, c: COLORS.maroon },
    { h: 20, c: COLORS.zinc500 },
    { h: 45, c: COLORS.rose }
  ];
  for (var sb22 = 0; sb22 < bars22.length; sb22++) {
    addRect(f22VerifierAnalytics, 816 + sb22 * 102, 580 - bars22[sb22].h, 48, bars22[sb22].h, bars22[sb22].c, 6);
  }

  addRect(f22VerifierAnalytics, 72, 640, 1296, 210, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f22VerifierAnalytics, 96, 660, 'Cumulative User Growth Over Time (1,165 Total Campus Users)', 14, 'bold', COLORS.zinc900);
  addRect(f22VerifierAnalytics, 96, 696, 1248, 132, COLORS.zinc50, 12, COLORS.zinc200, 1);
  for (var ag = 0; ag < 6; ag++) {
    addRect(f22VerifierAnalytics, 140 + ag * 196, 812 - (26 + ag * 16), 140, 26 + ag * 16, COLORS.maroon, 6);
  }

  // ============================================================================
  // 23 VERIFIER DASHBOARD: PENDING QUEUE & STUDENT REPORTS TABS
  // ============================================================================
  var nav23 = addNavbar(f23VerifierQueues, '', 'VERIFIER');
  addRect(f23VerifierQueues, 72, 92, 1296, 56, COLORS.white, 16, COLORS.zinc200, 1);
  var tab23Analytics = addButton(f23VerifierQueues, 92, 102, 250, 36, 'Admin Analytics & Visualizations', COLORS.zinc100, COLORS.zinc700, null, 8);
  addButton(f23VerifierQueues, 354, 102, 210, 36, 'Pending Submissions (1)', COLORS.maroon, COLORS.amberText, null, 8);
  addButton(f23VerifierQueues, 576, 102, 150, 36, 'All Listings (5)', COLORS.zinc100, COLORS.zinc700, null, 8);
  addButton(f23VerifierQueues, 738, 102, 168, 36, 'Student Reports (1)', COLORS.amberLight, COLORS.maroon, COLORS.amberBright, 8);

  // Table 1: Pending Submissions Queue
  addRect(f23VerifierQueues, 72, 168, 1296, 320, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 104, 192, 'Pending Submissions Awaiting Verification', 16, 'bold', COLORS.zinc900);
  addRect(f23VerifierQueues, 104, 232, 1232, 42, COLORS.zinc50, 8, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 124, 246, 'BOARDING HOUSE                  OWNER / CONTACT              PRICE       STATUS                       ACTION', 11, 'bold', COLORS.zinc500);
  addRect(f23VerifierQueues, 104, 286, 1232, 82, COLORS.white, 12, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 124, 304, 'Gicanal Annex Dormitory', 14, 'bold', COLORS.zinc900);
  addText(f23VerifierQueues, 124, 328, 'Zone VIII Poblacion (Barangay 8 - Loyo)', 11, 'regular', COLORS.zinc500);
  addText(f23VerifierQueues, 416, 314, 'Aling Maria (09123456789)', 12, 'medium', COLORS.zinc700);
  addText(f23VerifierQueues, 682, 314, '₱1,800', 14, 'extrabold', COLORS.maroon);
  addBadge(f23VerifierQueues, 780, 312, 'AWAITING_VERIFICATION', COLORS.amberLight, COLORS.amber, COLORS.amberBright);
  var btn23Review = addButton(f23VerifierQueues, 1140, 306, 176, 40, 'Review & Verify ->', COLORS.amberLight, COLORS.maroon, COLORS.amberBright, 10);

  // Table 2: Student Flagged Listing Reports
  addRect(f23VerifierQueues, 72, 512, 1296, 320, COLORS.white, 18, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 104, 536, 'Student Flagged Listing Reports', 16, 'bold', COLORS.zinc900);
  addRect(f23VerifierQueues, 104, 576, 1232, 42, COLORS.zinc50, 8, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 124, 590, 'LISTING NAME                    REASON                       REPORTED BY                  DATE          ACTION', 11, 'bold', COLORS.zinc500);
  addRect(f23VerifierQueues, 104, 630, 1232, 82, COLORS.white, 12, COLORS.zinc200, 1);
  addText(f23VerifierQueues, 124, 660, 'Collegiate Haven Private Room', 13, 'bold', COLORS.maroon);
  addText(f23VerifierQueues, 416, 660, 'Inaccurate Price / Hidden Fees', 12, 'bold', COLORS.rose);
  addText(f23VerifierQueues, 682, 660, 'student@ssubulan.edu.ph', 12, 'regular', COLORS.zinc600);
  addText(f23VerifierQueues, 940, 660, 'Nov 19, 2026', 12, 'regular', COLORS.zinc400);
  var btn23ViewRep = addButton(f23VerifierQueues, 1120, 650, 96, 36, 'View', COLORS.amberLight, COLORS.maroon, COLORS.amberBright, 8);
  addButton(f23VerifierQueues, 1228, 650, 88, 36, 'Dismiss', COLORS.roseLight, COLORS.rose, null, 8);

  // ============================================================================
  // 24 LISTING VERIFICATION CHECKLIST & STATUS MANAGER (ListingVerification.tsx)
  // ============================================================================
  var nav24 = addNavbar(f24ListingVerify, '', 'VERIFIER');
  var btn24Back = addButton(f24ListingVerify, 72, 92, 198, 34, '<- Back to Verifier Dashboard', COLORS.white, COLORS.zinc700, COLORS.zinc200, 10);

  addRect(f24ListingVerify, 72, 144, 820, 480, COLORS.white, 20, COLORS.zinc200, 1);
  addBadge(f24ListingVerify, 104, 174, 'AWAITING_VERIFICATION', COLORS.amberLight, COLORS.amber, COLORS.amberBright);
  addText(f24ListingVerify, 720, 174, '₱1,800 / mo', 20, 'extrabold', COLORS.maroon, 140, 'RIGHT');
  addText(f24ListingVerify, 104, 214, 'Gicanal Annex Dormitory', 24, 'extrabold', COLORS.zinc900);
  addText(f24ListingVerify, 104, 250, 'Zone VIII Poblacion (Barangay 8 - Loyo), Bulan, Sorsogon', 12, 'medium', COLORS.zinc600);
  addRect(f24ListingVerify, 104, 286, 756, 76, COLORS.zinc50, 12, COLORS.zinc200, 1);
  addText(f24ListingVerify, 122, 304, 'Newly built boarding rooms 4 mins walk from SSU Bulan Campus gate. Complete with Wi-Fi and water.', 12, 'regular', COLORS.zinc700, 720);
  addRect(f24ListingVerify, 104, 384, 368, 140, COLORS.zinc200, 12);
  addRect(f24ListingVerify, 492, 384, 368, 140, COLORS.zinc200, 12);
  addText(f24ListingVerify, 104, 548, 'Owner Contact: Aling Maria Gicanal • 09123456789 • Messenger Link Verified', 12, 'semibold', COLORS.zinc700);

  addRect(f24ListingVerify, 72, 646, 820, 144, COLORS.white, 20, COLORS.zinc200, 1);
  addText(f24ListingVerify, 104, 668, 'QUICK STATUS MANAGEMENT', 12, 'bold', COLORS.zinc900);
  addButton(f24ListingVerify, 104, 708, 176, 40, 'VERIFIED (Available)', COLORS.maroon, COLORS.amberText, null, 8);
  addButton(f24ListingVerify, 294, 708, 120, 40, 'RESERVED', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);
  addButton(f24ListingVerify, 428, 708, 110, 40, 'TAKEN', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);
  addButton(f24ListingVerify, 552, 708, 110, 40, 'EXPIRED', COLORS.white, COLORS.zinc700, COLORS.zinc200, 8);

  addRect(f24ListingVerify, 924, 144, 444, 646, COLORS.white, 20, COLORS.zinc200, 1);
  addText(f24ListingVerify, 956, 176, 'VERIFICATION CHECKLIST', 11, 'bold', COLORS.maroon);
  addText(f24ListingVerify, 956, 198, 'Verifier Inspection', 18, 'bold', COLORS.zinc900);
  var checks24 = [
    'Price Verified (Matches student budget & local rates)',
    'Photos Inspected (Matches actual rooms on visit)',
    'Availability Confirmed (Beds/rooms currently open)'
  ];
  for (var ck24 = 0; ck24 < checks24.length; ck24++) {
    addRect(f24ListingVerify, 956, 240 + ck24 * 62, 380, 50, COLORS.zinc50, 12, COLORS.zinc200, 1);
    addText(f24ListingVerify, 972, 257 + ck24 * 62, '[x]  ' + checks24[ck24], 11, 'medium', COLORS.zinc800, 348);
  }
  addInput(f24ListingVerify, 956, 442, 380, 110, 'Inspection Notes (Optional)', 'Verified on-site by SSU Bulan Campus Verification Team.', false);
  var btn24Approve = addButton(f24ListingVerify, 956, 578, 380, 48, 'Approve & Publish Listing', COLORS.maroon, COLORS.amberText, COLORS.amberBright, 12);
  addButton(f24ListingVerify, 956, 642, 380, 44, 'Reject Listing...', COLORS.roseLight, COLORS.rose, '#FECDD3', 12);

  // ============================================================================
  // WIRE ALL CLICKABLE PROTOTYPE NOODLES
  // ============================================================================
  var navConfigs = [
    { n: nav01, isOwner: false },
    { n: nav02, isOwner: false },
    { n: nav03, isOwner: true },
    { n: nav04, isOwner: false },
    { n: nav10, isOwner: false },
    { n: nav11, isOwner: false },
    { n: nav13, isOwner: false },
    { n: nav14, isOwner: false },
    { n: nav15, isOwner: false },
    { n: nav17, isOwner: false },
    { n: nav18, isOwner: false },
    { n: nav20, isOwner: true },
    { n: nav22, isOwner: false },
    { n: nav23, isOwner: false },
    { n: nav24, isOwner: false }
  ];

  for (var ni = 0; ni < navConfigs.length; ni++) {
    var cfg = navConfigs[ni];
    var nv = cfg.n;
    await linkClick(nv.home, f01HomeTop);
    if (nv.second) {
      await linkClick(nv.second, cfg.isOwner ? f03How : f10ListingsGrid);
    }
    if (nv.login) await linkClick(nv.login, f04LoginHub);
    if (nv.messages) await linkClick(nv.messages, f17Messages);
    if (nv.profile) await linkClick(nv.profile, f18Profile);
    if (nv.dash) await linkClick(nv.dash, f22VerifierAnalytics);
    if (nv.logout) await linkClick(nv.logout, f01HomeTop);
    if (nv.primaryRole) {
      await linkClick(nv.primaryRole, cfg.isOwner ? f20OwnerSubmit : f10ListingsGrid);
    }
  }

  // Home Flows
  await linkClick(btn01Search, f10ListingsGrid);
  await linkClick(btn01ScrollBot, f02HomeBot);
  await linkClick(btn02BrowseAll, f10ListingsGrid);
  for (var hc = 0; hc < homeCardBtns.length; hc++) {
    await linkClick(homeCardBtns[hc], f13DetailOverview);
  }
  await linkClick(btn03Browse, f10ListingsGrid);

  // Portal Hub -> Student / Owner / Verifier
  await linkClick(portalBtns04[0], f07StudentLogin);
  await linkClick(btn04StudentReg, f08StudentReg);
  await linkClick(portalBtns04[1], f19OwnerAuth);
  await linkClick(btn04OwnerReg, f19OwnerAuth);
  await linkClick(portalBtns04[2], f21VerifierLogin);

  // Shared Modals (Google + Password Recovery)
  await linkBack(btn05Back);
  await linkClick(btn05Update, f07StudentLogin);
  await linkClick(btn06Confirm, f10ListingsGrid);
  await linkBack(btn06Close);
  await linkBack(btn06Cancel);

  // Student Auth & Activation
  await linkClick(btn07Back, f04LoginHub);
  await linkClick(tab07Register, f08StudentReg);
  await linkClick(btn07Google, f06GoogleModal);
  await linkClick(btn07Forgot, f05Recovery);
  await linkClick(btn07Submit, f10ListingsGrid);
  await linkClick(btn08Back, f04LoginHub);
  await linkClick(tab08SignIn, f07StudentLogin);
  await linkClick(btn08Create, f09EmailActivate);
  await linkClick(btn09Activate, f10ListingsGrid);
  await linkClick(btn09Back, f08StudentReg);

  // Listings Grid / Map / Compare / Detail Tabs / Modals / Messages / Profile
  await linkClick(btn10MapView, f11ListingsMap);
  await linkClick(btn11GridView, f10ListingsGrid);
  await linkClick(btn11OpenDetail, f13DetailOverview);
  await linkClick(btn10ViewFirst, f13DetailOverview);
  await linkClick(btn10CompareNow, f12CompareReport);
  await linkBack(btn12Close);
  await linkBack(btn12Cancel);

  await linkClick(btn13Back, f10ListingsGrid);
  await linkClick(btn13Print, f16PrintLightbox);
  await linkClick(btn13Lightbox, f16PrintLightbox);
  await linkClick(btn13Report, f12CompareReport);
  await linkClick(tab13Nearby, f14DetailNearby);
  await linkClick(tab13Reviews, f15DetailReviews);
  await linkClick(btn13Chat, f17Messages);

  await linkClick(btn14Back, f13DetailOverview);
  await linkClick(tab14Overview, f13DetailOverview);
  await linkClick(tab14Reviews, f15DetailReviews);

  await linkClick(btn15Back, f13DetailOverview);
  await linkClick(tab15Overview, f13DetailOverview);
  await linkClick(tab15Nearby, f14DetailNearby);

  await linkBack(btn16Close);
  await linkBack(btn16CloseLb);

  await linkClick(btn17Back, f01HomeTop);
  await linkClick(btn17ViewList, f13DetailOverview);
  await linkClick(btn18Back, f01HomeTop);

  // Owner Portal Flows
  await linkClick(btn19Back, f04LoginHub);
  await linkClick(btn19Google, f06GoogleModal);
  await linkClick(btn19Forgot, f05Recovery);
  await linkClick(btn19SignIn, f20OwnerSubmit);
  await linkClick(btn19CreateOwner, f09EmailActivate);
  await linkClick(btn20Submit, f23VerifierQueues);

  // Verifier Portal Flows
  await linkClick(btn21Back, f04LoginHub);
  await linkClick(btn21Google, f06GoogleModal);
  await linkClick(btn21Forgot, f05Recovery);
  await linkClick(btn21Submit, f22VerifierAnalytics);
  await linkClick(btn22SignOut, f01HomeTop);
  await linkClick(tab22Pending, f23VerifierQueues);
  await linkClick(tab22Reports, f23VerifierQueues);
  await linkClick(tab23Analytics, f22VerifierAnalytics);
  await linkClick(btn23Review, f24ListingVerify);
  await linkClick(btn23ViewRep, f13DetailOverview);
  await linkClick(btn24Back, f23VerifierQueues);
  await linkClick(btn24Approve, f10ListingsGrid);

  // Set Prototype Flow Starting Point
  figma.currentPage.flowStartingPoints = [
    { nodeId: f01HomeTop.id, name: 'SSU Bulan Housing Complete Prototype' }
  ];

  var allFrames = [
    f01HomeTop, f02HomeBot, f03How, f04LoginHub, f05Recovery, f06GoogleModal,
    f07StudentLogin, f08StudentReg, f09EmailActivate, f10ListingsGrid, f11ListingsMap, f12CompareReport,
    f13DetailOverview, f14DetailNearby, f15DetailReviews, f16PrintLightbox, f17Messages, f18Profile,
    f19OwnerAuth, f20OwnerSubmit, f21VerifierLogin, f22VerifierAnalytics, f23VerifierQueues, f24ListingVerify
  ];
  figma.viewport.scrollAndZoomIntoView(allFrames);
  figma.notify('Done! Complete 24-screen SSU Bulan Housing prototype generated.');
  figma.closePlugin();
})();
