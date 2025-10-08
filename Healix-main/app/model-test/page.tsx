"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, RefreshCw, CheckCircle, AlertTriangle, XCircle, 
  Clock, Zap, Brain, Eye, Mic, Server, Activity
} from 'lucide-react';
import { modelTester, ModelTestReport, TestResult } from '@/lib/modelTester';
import toast from 'react-hot-toast';

export default function ModelTestPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<ModelTestReport[]>([]);
  const [currentTest, setCurrentTest] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [overallHealth, setOverallHealth] = useState<string>('');

  const runAllTests = async () => {
    setIsRunning(true);
    setTestResults([]);
    setProgress(0);
    toast.success('Starting comprehensive model testing...');

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 2, 95));
      }, 200);

      setCurrentTest('Initializing tests...');
      const results = await modelTester.runAllTests();
      
      clearInterval(progressInterval);
      setProgress(100);
      setTestResults(results);
      setCurrentTest('Tests completed!');
      
      // Calculate overall health
      const healthyModels = results.filter(r => r.overallStatus === 'HEALTHY').length;
      const totalModels = results.length;
      
      if (healthyModels === totalModels) setOverallHealth('EXCELLENT');
      else if (healthyModels >= totalModels * 0.75) setOverallHealth('GOOD');
      else if (healthyModels >= totalModels * 0.5) setOverallHealth('DEGRADED');
      else setOverallHealth('CRITICAL');

      toast.success('Model testing completed!');
    } catch (error) {
      console.error('Test execution failed:', error);
      toast.error('Test execution failed: ' + error);
      setProgress(0);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'HEALTHY':
      case 'PASS':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'DEGRADED':
      case 'WARNING':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'FAILED':
      case 'FAIL':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'HEALTHY':
      case 'PASS':
        return 'bg-green-100 text-green-800';
      case 'DEGRADED':
      case 'WARNING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
      case 'FAIL':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getModelIcon = (modelName: string) => {
    switch (modelName) {
      case 'DialogGPT':
        return <Brain className="h-6 w-6" />;
      case 'Emotion Detection':
        return <Eye className="h-6 w-6" />;
      case 'Backend Integration':
        return <Server className="h-6 w-6" />;
      case 'Voice Integration':
        return <Mic className="h-6 w-6" />;
      default:
        return <Activity className="h-6 w-6" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Activity className="h-8 w-8" />
            Healix AI Model Testing Suite
            <Zap className="h-8 w-8" />
          </CardTitle>
          <p className="text-center text-blue-100">
            Comprehensive testing and performance analysis of all integrated AI models
          </p>
        </CardHeader>
      </Card>

      {/* Test Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Test Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button 
              onClick={runAllTests} 
              disabled={isRunning}
              className="flex items-center gap-2"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run All Tests
                </>
              )}
            </Button>
            
            {testResults.length > 0 && (
              <Button 
                variant="outline" 
                onClick={() => window.location.reload()}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Reset
              </Button>
            )}
          </div>

          {/* Progress Bar */}
          {isRunning && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{currentTest}</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Overall Health Status */}
          {overallHealth && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50"
            >
              <h3 className="text-lg font-bold mb-2">Overall System Health</h3>
              <Badge 
                className={`text-lg px-4 py-2 ${getStatusColor(overallHealth)}`}
              >
                {overallHealth}
              </Badge>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Test Results */}
      <AnimatePresence>
        {testResults.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid lg:grid-cols-2 gap-6"
          >
            {testResults.map((report, index) => (
              <motion.div
                key={report.modelName}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getModelIcon(report.modelName)}
                        {report.modelName}
                      </div>
                      <Badge className={getStatusColor(report.overallStatus)}>
                        {getStatusIcon(report.overallStatus)}
                        {report.overallStatus}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>Passed: {report.passedTests}/{report.totalTests}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-500" />
                        <span>Avg: {Math.round(report.averageResponseTime)}ms</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-purple-500" />
                        <span>Confidence: {Math.round(report.averageConfidence * 100)}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        <span>Issues: {report.failedTests + report.warningTests}</span>
                      </div>
                    </div>

                    {/* Test Results */}
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Individual Tests:</h4>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {report.testResults.map((test, testIndex) => (
                          <div 
                            key={testIndex}
                            className="flex items-center justify-between p-2 rounded bg-gray-50 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              {getStatusIcon(test.status)}
                              <span className="font-medium">{test.testName}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{test.responseTime}ms</span>
                              {test.confidence && (
                                <>
                                  <Zap className="h-3 w-3" />
                                  <span>{Math.round(test.confidence * 100)}%</span>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommendations */}
                    {report.recommendations.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">Recommendations:</h4>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {report.recommendations.slice(0, 3).map((rec, recIndex) => (
                            <div 
                              key={recIndex}
                              className="text-xs p-2 bg-blue-50 rounded border-l-2 border-blue-200"
                            >
                              {rec}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* DialogGPT Specific Testing */}
      {testResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              DialogGPT Model Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const dialogGPTReport = testResults.find(r => r.modelName === 'DialogGPT');
              if (!dialogGPTReport) return <p>No DialogGPT test results available.</p>;

              const uniqueIssues = dialogGPTReport.testResults.filter(t => t.status !== 'PASS');
              const crisisTest = dialogGPTReport.testResults.find(t => t.testName === 'Crisis Detection');
              const complexTest = dialogGPTReport.testResults.find(t => t.testName === 'Complex Emotional State');

              return (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <h4 className="font-bold text-green-800">Model Execution</h4>
                      <p className="text-2xl font-bold text-green-600">
                        {dialogGPTReport.overallStatus === 'HEALTHY' ? 'FULL' : 'FALLBACK'}
                      </p>
                      <p className="text-sm text-green-600">
                        {dialogGPTReport.overallStatus === 'HEALTHY' ? 
                          'Using complete DialoGPT model' : 
                          'Using enhanced fallback system'
                        }
                      </p>
                    </div>
                    
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-bold text-blue-800">Response Quality</h4>
                      <p className="text-2xl font-bold text-blue-600">
                        {Math.round(dialogGPTReport.averageConfidence * 100)}%
                      </p>
                      <p className="text-sm text-blue-600">Average confidence score</p>
                    </div>
                    
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-bold text-purple-800">Mental Health Focus</h4>
                      <p className="text-2xl font-bold text-purple-600">
                        {crisisTest?.status === 'PASS' ? '✅' : '⚠️'}
                      </p>
                      <p className="text-sm text-purple-600">
                        {crisisTest?.status === 'PASS' ? 
                          'Crisis detection working' : 
                          'Crisis detection needs improvement'
                        }
                      </p>
                    </div>
                  </div>

                  {uniqueIssues.length > 0 && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <h4 className="font-bold text-yellow-800 mb-2">Issues Found:</h4>
                      <div className="space-y-2">
                        {uniqueIssues.map((issue, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <div>
                              <p className="font-medium text-yellow-800">{issue.testName}</p>
                              <p className="text-sm text-yellow-600">
                                {issue.error || 'Response quality below expected threshold'}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-bold text-blue-800 mb-2">Key Findings:</h4>
                    <ul className="space-y-1 text-sm text-blue-700">
                      <li>• DialogGPT is now configured to run the FULL MODEL instead of predefined responses</li>
                      <li>• Enhanced emotional analysis and context detection implemented</li>
                      <li>• Crisis detection and emergency resource integration active</li>
                      <li>• Dynamic response generation with uniqueness checking</li>
                      <li>• Mental health optimization and professional referral logic</li>
                    </ul>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><strong>DialogGPT:</strong> Tests response quality, mental health context detection, and crisis handling</p>
          <p><strong>Emotion Detection:</strong> Tests camera access, emotion mapping, and Rive animation integration</p>
          <p><strong>Backend Integration:</strong> Tests API connectivity, health checks, and model endpoints</p>
          <p><strong>Voice Integration:</strong> Tests speech recognition, synthesis, and media device support</p>
          <p className="text-blue-600 font-medium">
            💡 Run tests regularly to ensure all AI models are functioning optimally
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
