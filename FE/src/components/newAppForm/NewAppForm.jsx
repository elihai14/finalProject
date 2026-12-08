import classes from "./newAppForm.module.css";
// ייבוא פונקציות העזר לקבלת פרטי המשתמש, שעות פנויות ויצירת תור חדש
import { fetchUser, getHoursSelect, handleCreateApp } from "../../../js/mainFunctionView";
import { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
// קומפוננטת טופס לקביעת תור חדש
export default function NewAppForm({ onSuccess, setReloadApps }) {
// ניהול משתני State עבור רשימת הספרים, השירותים, השעות, והבחירות של המשתמש
  const [barbers, setBarbers] = useState([]); // מצב לשמירת רשימת הספרים
  const [loading, setLoading] = useState(true);
  const [selectedBarber, setSelectedBarber] = useState(""); // הספר שנבחר
  const [services, setServices] = useState([]); // שירותי הספר שנבחר
  const [loadingServices, setLoadingServices] = useState(false);
  const [user, setUser] = useState({}); // ימי העבודה של הספר הנבחר
  const [selectedService, setSelectedService] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [hours, setHours] = useState([]);
  const [selectedHour, setSelectedHour] = useState("");

// קבלת התאריך של היום בפורמט YYYY-MM-DD לקביעת תאריך מינימלי
  const today = new Date().toISOString().split("T")[0];

// טעינת רשימת הספרים ופרטי המשתמש המחובר בעת ענידת הקומפוננטה
  useEffect(() => {
    const fetchBarbers = async () => {
      try {
        const response = await fetch("http://localhost:5000/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "ספר" }), // זה יחזיר גם מנהלים בזכות השינוי בשרת
        });

        const data = await response.json();
        if (response.ok) {
          setBarbers(data);
        }
        setLoading(false);
      } catch (error) {
        console.error("שגיאה בטעינת הספרים:", error);
        setLoading(false);
      }
    
    };
    fetchUser(setUser);
    fetchBarbers();
  }, []);

  // פונקציה שנייה: הבאת שירותים לפי הספר שנבחר (רצה בכל פעם ש-selectedBarber משתנה)
  useEffect(() => {
    if (!selectedBarber) {
      setServices([]); // אם לא נבחר ספר, נקה את רשימת השירותים
      return;
    }

    const fetchServices = async () => {
      setLoadingServices(true);
      try {
        // תיקון: שולחים את המפתח הנכון שה-Backend וה-DB מצפים לו!
        const response = await fetch(`http://localhost:5000/services`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ barberMail: selectedBarber }),
        });
        const data = await response.json();
        setServices(Array.isArray(data) ? data : []);
      } catch (error) {
        setServices([]);
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, [selectedBarber]);

  // שליפת השעות הזמינות בכל שינוי של ספר, שירות או תאריך
  useEffect(() => {
    if (!selectedBarber || !selectedService || !selectedDate) return;

    const fetchHours = async () => {
      const result = await getHoursSelect(
        selectedBarber,
        selectedDate,
        selectedService,
        user.mail_address
      );

      setHours(result);
    };

    fetchHours();
  }, [selectedBarber, selectedService, selectedDate]);

// פונקציה לשליחת טופס קביעת התור
  const submitAppointment = async () => {
    await handleCreateApp(
      selectedDate,
      selectedBarber,
      selectedHour,
      selectedService,
      setSelectedBarber,
      setSelectedService,
      setSelectedDate,
      setSelectedHour,
      setHours,
      setReloadApps
    );

    onSuccess?.(); // 👈 זה הרענון
  };

  return (
    <div className={classes.container} id="addApp-form">
      <form id="appointmentForm" className={classes.main_form}>
{/* שדה בחירת ספר */}
        <div className={classes.form_group}>
          <label htmlFor="barberSelect">בחר ספר</label>
          <select
            name="barberSelect"
            id="barberSelect"
            className={classes.form_input}
            onChange={(e) => setSelectedBarber(e.target.value)} // מעדכן את ה-State
            required
          >
            <option value="">
              {loading
                ? "טוען נתונים..."
                : barbers.length === 0
                ? "אין ספרים עדיין"
                : "-- בחר ספר --"}
            </option>
            {barbers.map((e) => (
              <option key={e.mail_address} value={e.mail_address}>
                {e.user_name}
              </option>
            ))}
          </select>
        </div>
{/* שדה בחירת שירות */}
        <div className={classes.form_group}>
          <label htmlFor="serviceSelect">בחר שירות</label>
          <select
            name="serviceSelect"
            id="serviceSelect"
            className={classes.form_input}
            disabled={!selectedBarber}
            onChange={(e) => setSelectedService(e.target.value)}
            required
          >
            <option value="">
              {!selectedBarber
                ? "בחר ספר קודם"
                : loadingServices
                ? "טוען נתונים..."
                : services.length === 0
                ? "אין שירותים עדיין"
                : "-- בחר שירות --"}
            </option>
            {services.map((e) => (
              <option key={e.service_name} value={e.service_name}>
                {e.service_name} {e.price}
              </option>
            ))}
          </select>
        </div>
{/* שדה בחירת תאריך */}
        <div className={classes.form_group}>
          <label htmlFor="dateInput">בחר תאריך</label>
          {/* <input
            type="date"
            id="dateInput"
            className={classes.form_input}
            disabled={!selectedBarber || !selectedService}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={today}
            required
          /> */}

          <DatePicker
            selected={selectedDate}
            className={classes.salonDatepicker}
            onChange={(e) => setSelectedDate(e.target.value)}
            dateFormat="dd/MM/yyyy"
            placeholderText="בחר תאריך"
            minDate={new Date()}
            calendarClassName={classes.salonCalendar}
            wrapperClassName={classes.salonDatepickerWrapper}
            // includeDates={availableDates.map(
            //   date => new Date(date + "T12:00:00")
            // )}
          />
        </div>
        
      

{/* שדה בחירת שעה */}
        <div className={classes.form_group}>
          <label htmlFor="hourSelect">בחר שעה</label>
          <select
            id="hourSelect"
            className={classes.form_input}
            disabled={!selectedBarber || !selectedService || !selectedDate}
            onChange={(e) => setSelectedHour(e.target.value)}
            required
          >
            <option value="">
              {hours.length === 0 ? "אין שעות זמינות" : "-- בחר שעה --"}
            </option>

            {hours.map((h, i) => (
              <option key={i} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

{/* כפתור אישור לקביעת התור */}
        <button
          type="button"
          onClick={submitAppointment}
          className={classes.btn_submit}
          disabled={
            !selectedBarber ||
            !selectedService ||
            !selectedDate ||
            !selectedHour
          }
        >
          קבע תור
        </button>
      </form>
    </div>
  );
}