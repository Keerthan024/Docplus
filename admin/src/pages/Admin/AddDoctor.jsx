import { useEffect, useContext, useState, useRef } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { AppContext } from '../../context/store'
import { AdminContext } from '../../context/store'
import axios from 'axios'
import { toast } from 'react-toastify'
import { FiUser, FiMail, FiLock, FiBriefcase, FiBook, FiMapPin, FiEdit2, FiPlus } from 'react-icons/fi'

const AddDoctor = () => {
  const [docImg, setDocImg] = useState(false)
  const [preview, setPreview] = useState('')
  useEffect(() => {
    if (!docImg) return
    const url = URL.createObjectURL(docImg)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [docImg])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [experience, setExperience] = useState('1 Year')
  const [fees, setFees] = useState('')
  const [about, setAbout] = useState('')
  const [speciality, setSpeciality] = useState('General physician')
  const [degree, setDegree] = useState('MBBS')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  const { backendUrl } = useContext(AppContext)
  const { aToken } = useContext(AdminContext)

  const experienceOptions = [
    '1 Year',
    '2 Years',
    '3 Years',
    '4 Years',
    '5 Years',
    '6 Years',
    '7 Years',
    '8 Years',
    '9 Years',
    '10 Years',
  ]
  const specialityOptions = [
    'General physician',
    'Gynecologist',
    'Dermatologist',
    'Pediatricians',
    'Neurologist',
    'Gastroenterologist',
  ]

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      if (!docImg) {
        toast.error('Please upload a doctor image')
        return
      }

      const formData = new FormData()
      formData.append('image', docImg)
      formData.append('name', name)
      formData.append('email', email)
      formData.append('password', password)
      formData.append('experience', experience)
      formData.append('fees', Number(fees))
      formData.append('about', about)
      formData.append('speciality', speciality)
      formData.append('degree', degree)
      formData.append('address', JSON.stringify({ line1: address1, line2: address2 }))

      const { data } = await axios.post(backendUrl + '/api/admin/add-doctor', formData, {
        headers: { aToken },
      })

      if (data.success) {
        toast.success(data.message)
        // Reset form
        setDocImg(false)
        setName('')
        setPassword('')
        setEmail('')
        setAddress1('')
        setAddress2('')
        setDegree('MBBS')
        setAbout('')
        setFees('')
        setExperience('1 Year')
        setSpeciality('General physician')
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Failed to add doctor')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageClick = () => {
    fileInputRef.current.click()
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 10,
      },
    },
  }

  return (
    <Motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="p-6 w-full max-w-7xl mx-auto"
    >
      <Motion.h1
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-6"
      >
        Add New Doctor
      </Motion.h1>

      <Motion.form
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        onSubmit={onSubmitHandler}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6 md:p-8"
      >
        {/* Image Upload */}
        <Motion.div variants={itemVariants} className="flex flex-col items-center mb-8">
          <Motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            role="button"
            tabIndex={0}
            aria-label="Upload doctor photo"
            onKeyDown={(e) => {
              if (['Enter', ' '].includes(e.key)) {
                e.preventDefault()
                handleImageClick()
              }
            }}
            onClick={handleImageClick}
            className="relative w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-700 border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center cursor-pointer overflow-hidden"
          >
            {docImg ? (
              <img src={preview} alt="Doctor Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-4">
                <FiUser className="mx-auto text-3xl text-gray-400 dark:text-gray-500" />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Upload Photo</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              onChange={(e) => {
                setDocImg(e.target.files[0])
                e.target.value = ''
              }}
              type="file"
              className="hidden"
              accept="image/*"
            />
          </Motion.div>
          {docImg && (
            <Motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              type="button"
              onClick={() => setDocImg(false)}
              className="mt-2 text-sm text-red-500 hover:text-red-700 dark:hover:text-red-400"
            >
              Remove Image
            </Motion.button>
          )}
        </Motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Name */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiUser className="text-primary" />
                Doctor Name
              </label>
              <input
                id="doctor-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                placeholder="Enter doctor's name"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              />
            </Motion.div>

            {/* Email */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiMail className="text-primary" />
                Email Address
              </label>
              <input
                id="doctor-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="Enter email address"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              />
            </Motion.div>

            {/* Password */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-password"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiLock className="text-primary" />
                Password
              </label>
              <input
                minLength={8}
                id="doctor-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Set password"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              />
            </Motion.div>

            {/* Experience */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-experience"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiBriefcase className="text-primary" />
                Experience
              </label>
              <select
                id="doctor-experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none"
              >
                {experienceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Motion.div>

            {/* Fees */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-fees"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <span className="text-primary">₹</span>
                Consultation Fees
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  ₹
                </span>
                <input
                  min="1"
                  id="doctor-fees"
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  type="number"
                  placeholder="Enter consultation fees"
                  className="w-full pl-8 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  required
                />
              </div>
            </Motion.div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* Speciality */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-speciality"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiUser className="text-primary" />
                Speciality
              </label>
              <select
                id="doctor-speciality"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none"
              >
                {specialityOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Motion.div>

            {/* Degree */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-degree"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiBook className="text-primary" />
                Degree
              </label>
              <input
                id="doctor-degree"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                type="text"
                placeholder="Enter doctor's degree"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                required
              />
            </Motion.div>

            {/* Address */}
            <Motion.div variants={itemVariants}>
              <label
                htmlFor="doctor-address1"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
              >
                <FiMapPin className="text-primary" />
                Address
              </label>
              <input
                id="doctor-address1"
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                type="text"
                placeholder="Address line 1"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all mb-2"
                required
              />
              <input
                aria-label="Address line 2"
                value={address2}
                onChange={(e) => setAddress2(e.target.value)}
                type="text"
                placeholder="Address line 2"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </Motion.div>
          </div>
        </div>

        {/* About Doctor */}
        <Motion.div variants={itemVariants} className="mt-6">
          <label
            htmlFor="doctor-about"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-2"
          >
            <FiEdit2 className="text-primary" />
            About Doctor
          </label>
          <textarea
            required
            id="doctor-about"
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            rows={4}
            placeholder="Write about the doctor's qualifications, expertise, etc."
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </Motion.div>

        {/* Submit Button */}
        <Motion.div variants={itemVariants} className="mt-8 flex justify-center">
          <Motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={isSubmitting}
            className={`px-8 py-3 rounded-full font-medium text-white bg-primary hover:bg-primary-dark transition-all flex items-center gap-2 ${
              isSubmitting ? 'opacity-80' : ''
            }`}
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Adding Doctor...
              </>
            ) : (
              <>
                <FiPlus />
                Add Doctor
              </>
            )}
          </Motion.button>
        </Motion.div>
      </Motion.form>
    </Motion.div>
  )
}

export default AddDoctor
