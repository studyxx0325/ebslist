import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Delete } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PasswordLockProps {
  onUnlock: () => void;
}

export function PasswordLock({ onUnlock }: PasswordLockProps) {
  const [password, setPassword] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const correctPassword = "202611";

  const keypadNumbers = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
    ["", 0, "delete"]
  ];

  const handleNumberPress = (num: number | string) => {
    if (num === "delete") {
      setPassword(prev => prev.slice(0, -1));
    } else if (num !== "" && password.length < 6) {
      const newPassword = password + num;
      setPassword(newPassword);
      
      if (newPassword.length === 6) {
        if (newPassword === correctPassword) {
          setTimeout(() => {
            onUnlock();
          }, 200);
        } else {
          setIsShaking(true);
          setTimeout(() => {
            setPassword("");
            setIsShaking(false);
          }, 500);
        }
      }
    }
  };

  const renderPasswordDots = () => {
    return Array.from({ length: 6 }, (_, i) => (
      <motion.div
        key={i}
        className={`w-4 h-4 rounded-full border-2 ${
          i < password.length 
            ? "bg-blue-500 border-blue-500" 
            : "border-gray-300 dark:border-gray-600"
        }`}
        initial={{ scale: 0.8 }}
        animate={{ scale: i < password.length ? 1.1 : 1 }}
        transition={{ duration: 0.1 }}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            className="w-20 h-20 mx-auto mb-6 bg-blue-500 rounded-full flex items-center justify-center"
            animate={isShaking ? { x: [-5, 5, -5, 5, 0] } : {}}
            transition={{ duration: 0.5 }}
          >
            <Lock className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
            비밀번호를 입력하세요
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            6자리 비밀번호로 앱을 보호합니다
          </p>
        </div>

        {/* Password Dots */}
        <motion.div
          className="flex justify-center gap-4 mb-12"
          animate={isShaking ? { x: [-5, 5, -5, 5, 0] } : {}}
          transition={{ duration: 0.5 }}
        >
          {renderPasswordDots()}
        </motion.div>

        {/* iPhone-style Keypad */}
        <div className="w-full flex justify-center">
          <div className="grid grid-cols-3 gap-4 w-fit">
            {keypadNumbers.flat().map((num, index) => {
              if (num === "") {
                return <div key={index} className="h-16 w-16" />;
              }
              
              if (num === "delete") {
                return (
                  <Button
                    key={index}
                    variant="ghost"
                    className="h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center touch-manipulation"
                    onClick={() => handleNumberPress(num)}
                    onTouchStart={(e) => e.stopPropagation()}
                    type="button"
                  >
                    <Delete className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                  </Button>
                );
              }

              return (
                <Button
                  key={index}
                  variant="ghost"
                  className="h-16 w-16 rounded-full bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 text-2xl font-medium text-gray-800 dark:text-gray-200 touch-manipulation flex items-center justify-center"
                  onClick={() => handleNumberPress(num)}
                  onTouchStart={(e) => e.stopPropagation()}
                  type="button"
                >
                  {num}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Error Message */}
        {isShaking && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-red-500 mt-6 text-sm"
          >
            잘못된 비밀번호입니다. 다시 시도해주세요.
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}